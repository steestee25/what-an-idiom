import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const { geminiSchema } = require("../schemas/idiom");

const neo4j = require('neo4j-driver');

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;

const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

export const translate = async (idiom) => {
  //console.log("translate() called with idiom:", idiom);

  const trimmedIdiom = idiom.trim();
  //console.log("Using trimmed idiom:", trimmedIdiom);

  // First, try to query Neo4j for a verified translation in the admin vocabulary
  const session = driver.session();
  try {
    //console.log("Executing Neo4j query...");
    const cypherQuery = `
      MATCH (u:User {admin: true})-[:HAS_VOCABULARY]->(v:Vocabulary)-[:CONTAINS_IDIOM]->(i:Idiom)
      WHERE toLower(i.expression) CONTAINS toLower($idiom)
      OPTIONAL MATCH (i)-[:APPEARS_IN]->(c:Context)
      WITH i, collect(c.phrase) AS originalPhrases
      OPTIONAL MATCH (i)-[:TRANSLATES_INTO]-(t:Idiom)
      OPTIONAL MATCH (t)-[:APPEARS_IN]->(tc:Context)
      WITH i, originalPhrases, t, collect(tc.phrase) AS tPhrases
      RETURN 
        { 
          language: i.language, 
          expression: i.expression, 
          contextPhrases: originalPhrases 
        } AS original,
        collect(
          { 
            language: t.language, 
            expression: t.expression, 
            contextPhrases: tPhrases 
          }
        ) AS translations
    `;
    const result = await session.run(cypherQuery, { idiom: trimmedIdiom });
    //console.log("Neo4j query executed. Number of records:", result.records.length);

    if (result.records.length > 0) {
      const record = result.records[0];
      const original = record.get("original");
      const translationsRaw = record.get("translations");

      const targetLang = translationsRaw.find(t => t.language !== original.language)?.language || "";

      // Format the translations to match schema
      const translations = translationsRaw
        .filter(t => t.language === targetLang)
        .map(t => {
          const exampleSource = original.contextPhrases?.[0] || `Example with ${trimmedIdiom}`;
          const exampleTarget = t.contextPhrases?.[0] || `Esempio con ${t.expression}`;
          return {
            translation: t.expression,
            examplePhraseSourceLanguage: exampleSource.replace(new RegExp(trimmedIdiom, 'i'), `${trimmedIdiom}`.charAt(0).toLowerCase() + `${trimmedIdiom}`.slice(1)),
            examplePhraseTargetLanguage: exampleTarget.replace(new RegExp(t.expression, 'i'), `${t.expression}`.charAt(0).toLowerCase() + `${t.expression}`.slice(1))
          };
        });

      return {
        idiom: trimmedIdiom,
        isIdiom: true,
        isOffensive: false,
        isIdiomVerified: true,
        sourceLanguage: original.language,
        targetLanguage: targetLang,
        translations: translations
      };
    }
    else {
      console.log("No verified translations found in Neo4j.");
    }
  } catch (error) {
    console.error("Neo4j query error:", error);
  } finally {
    await session.close();
    console.log("Neo4j session closed.");
  }


  // Fallback: if no verified translation is found, call the Gemini API
  console.log("Falling back to Gemini API.");
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: geminiSchema,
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
    //console.log("Calling Gemini API with prompt:", prompt);
    const resultGemini = await model.generateContent(prompt);
    console.log("Gemini API response received.");
    return JSON.parse(resultGemini.response.text());
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error;
  }
};
