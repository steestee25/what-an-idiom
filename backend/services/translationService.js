const { GoogleGenerativeAI } = require("@google/generative-ai");
const { translationSchema, moreContextsSchema } = require("../schemas/idiom");

const neo4j = require('neo4j-driver');

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;

let driver;
let aiClient;

function getDriver() {
  if (!driver) {
    driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));
  }
  return driver;
}

function getAIClient() {
  if (!aiClient) {
    aiClient = new GoogleGenerativeAI(process.env.API_KEY);
  }
  return aiClient;
}

const translate = async (idiom) => {

  const trimmedIdiom = idiom.trim();

  // First, try to query Neo4j for a verified translation in the admin vocabulary
  const session = getDriver().session();
  try {
    const cypherQuery = `
      MATCH (u:User {admin: true})-[:HAS_VOCABULARY]->(v:Vocabulary)-[:CONTAINS_IDIOM]->(idiom:Idiom)
      WHERE toLower(idiom.expression) CONTAINS toLower($idiom)
      MATCH (idiom)-[:TRANSLATES_INTO]->(translation:Idiom)
      MATCH (idiom)-[:APPEARS_IN]->(sourceContext:Context)
      MATCH (translation)-[:APPEARS_IN]->(targetContext:Context)
      MATCH (sourceContext)-[:ASSOCIATED_WITH]->(targetContext)
      WITH idiom.expression AS idiom,
        idiom.language AS sourceLanguage,
        translation.language AS targetLanguage,
        translation.expression AS translation,
        sourceContext.phrase AS examplePhraseSourceLanguage,
        targetContext.phrase AS examplePhraseTargetLanguage
      WITH sourceLanguage, idiom, targetLanguage,
        COLLECT({
          translation: translation,
          examplePhraseSourceLanguage: examplePhraseSourceLanguage,
          examplePhraseTargetLanguage: examplePhraseTargetLanguage
        }) AS translations
      RETURN {
        isIdiom: true,
        isOffensive: false,
        isIdiomVerified: true,
        idiom: idiom,
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
        translations: translations
      } AS result
    `;
    const result = await session.run(cypherQuery, { idiom: trimmedIdiom });

    if (result.records.length > 0) {
      const record = result.records[0];
      const object = record.get('result');
      return object;
    }
  } catch (error) {
    throw new Error(`Neo4j query error: ${error.message}`);
  } finally {
    await session.close();
  }

  // Fallback: if no verified translation is found, call the Gemini API
  const model = getAIClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: translationSchema,
      temperature: 0.15,
      seed: 42
    },
  });

  const prompt = `Translate the English idiom "${idiom}" into Italian. Follow these detailed guidelines:

1. **Idiomatic Accuracy:**  
  - Use only **widely recognized, natural Italian idioms** that convey the same meaning.  
  - Do **not** provide literal translations unless they are actually used in everyday Italian.  

2. **Consistency & Determinism:**  
  - Ensure that each translation follows idiomatic usage.  
  - If an idiom has multiple valid translations, prioritize the most commonly used.  

3. **Example Sentences:**  
  - For each translation, include:  
    - An **English** example sentence with the idiom highlighted inside << >> .  
    - An **Italian** example sentence with the idiomatic translation inside << >>.  

4. **Common Usage Validation:**  
  - Check if the idiomatic expression appears in **reputable Italian phrasebooks, dictionaries, or everyday speech**.  
  - If a translation is **not commonly found in Italian idiomatic speech**, **discard it**.  

5. **Strict Exclusion of Literal Translations:**  
  - Do **not** include unnatural, rarely used, or word-for-word translations.  

6. **Third Translation Rule:**  
  - By default, include **two** translations.  
  - Add a **third** translation **only if it is widely recognized and commonly used**.  
    
7. **If the input is not an idiom:**
  - Set the isIdiom property to false

For example, when translating "call it a day" into Italian:  
Correct:
[
  {
    "translation": "Farla finita per oggi",
    "examplePhraseSourceLanguage": "Let's <<call it a day>> and go home.",
    "examplePhraseTargetLanguage": "<<Facciamola finita per oggi>> e andiamo a casa."
  },
  {
    "translation": "Chiudere bottega",
    "examplePhraseSourceLanguage": "It's getting late, let's <<call it a day>> and go home.",
    "examplePhraseTargetLanguage": "Si sta facendo tardi, <<chiudiamo bottega>> e andiamo a casa."
  }
]
Incorrect:
[
  {
    "translation": "Chiamarlo un giorno",
    "examplePhraseSourceLanguage": "Let's <<call it a day>> and go home.",
    "examplePhraseTargetLanguage": "Andiamo a casa, <<chiamamolo un giorno>>."
  }
]
`;

  try {
    const resultGemini = await model.generateContent(prompt);
    return JSON.parse(resultGemini.response.text());
  } catch (error) {
    throw new Error(`Error calling Gemini API: ${error.message}`);
  }
};

const moreContexts = async (idiom, currentTranslations) => {
  const model = getAIClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: moreContextsSchema,
      temperature: 0.75,
      seed: 42
    },
  });

  const prompt = `
You are given an English idiom: "${idiom}"

These are the only allowed Italian idiomatic translations:
${currentTranslations.map(t => `- "${t.translation}"`).join('\n')}

These translations must be used exactly as written — no variations, additions, or new ones are allowed.

---

These are the example phrases that have already been used and **must not be repeated**:

${currentTranslations.map(t => {
    return `- "${t.translation}": "${t.examplePhraseSourceLanguage}" / "${t.examplePhraseTargetLanguage}"`;
  }).join('\n')}

---

 Your task is to generate **two new usage examples**, reusing each translation once.

📌 Requirements:
1.  Use **only** the allowed translations above — strictly no new ones.
2.  Do **not repeat** or closely paraphrase the already used phrases listed above.
3.  Write realistic, natural sentences that reflect **everyday language**.
4.  Output must follow this structure:
[
  {
    "translation": "Farla finita per oggi",
    "examplePhraseSourceLanguage": "New sentence with <<call it a day>>.",
    "examplePhraseTargetLanguage": "New sentence with <<farla finita per oggi>>."
  },
  {
    "translation": "Chiudere bottega",
    "examplePhraseSourceLanguage": "Another new sentence with <<call it a day>>.",
    "examplePhraseTargetLanguage": "Another new sentence with <<chiudere bottega>>."
  }
]

📎 Wrap the idiom in << >> in both source and target sentences.

Now return only the JSON array with the new example phrases.
  `;

  try {
    const resultGemini = await model.generateContent(prompt);
    return JSON.parse(resultGemini.response.text());
  } catch (error) {
    throw new Error(`Error calling Gemini API: ${error.message}`);
  }
};

function _resetClientsForTest() {
  driver = undefined;
  aiClient = undefined;
}

module.exports = {
  translate,
  moreContexts,
  _resetClientsForTest,
};