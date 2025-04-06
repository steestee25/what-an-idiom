import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const { geminiSchema } = require("../schemas/idiom");

export const translate = async (idiom) => {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: geminiSchema,
      temperature: 0.15,
      //top_k: 40,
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
      - Examples of **unacceptable** translations:  
        - "Cash cow" → **"vacca da mungere"** (NOT commonly used in Italian)  
        - "Burning a hole in your pocket" → **"scottare in tasca"**, **bruciare le mani**, **prudere le mani** (Unnatural)  

    6. **Third Translation Rule:**  
      - By default, include **two** translations.  
      - Add a **third** translation **only if it is widely recognized and commonly used**.  
    
    7. **If the input is not an idiom:**
      - Set the isIdiom property to false

    For example, when translating "call it a day" into Italian:  
    Correct:
    [
      {
        "translation": "farla finita per oggi",
        "examplePhraseSourceLanguage": "Let's <<call it a day>> and go home.",
        "examplePhraseTargetLanguage": "<<Facciamola finita per oggi>> e andiamo a casa."
      },
      {
        "translation": "chiudere bottega",
        "examplePhraseSourceLanguage": "It's getting late, let's <<call it a day>> and go home.",
        "examplePhraseTargetLanguage": "Si sta facendo tardi, <<chiudiamo bottega>> e andiamo a casa."
      }
    ]
    Incorrect:
    [
      {
        "translation": "chiamarlo un giorno",
        "examplePhraseSourceLanguage": "Let's <<call it a day>> and go home.",
        "examplePhraseTargetLanguage": "Andiamo a casa, <<chiamiamolo un giorno>>."  (word-for-word, **incorrect**)
      }
    ]
  `;

  try {
    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text());
  } catch (error) {
    throw error;
  }
};