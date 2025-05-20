const fetchTranslationFromUser = `
    MATCH (u:User {email: $userEmail})-[:HAS_VOCABULARY]->(v:Vocabulary)-[:CONTAINS_IDIOM]->(idiom:Idiom)
    WHERE toLower(idiom.expression) CONTAINS toLower($idiom)
    MATCH (idiom)-[:TRANSLATES_INTO]->(translation:Idiom)
    MATCH (idiom)-[:APPEARS_IN]->(sourceContext:Context)
    MATCH (translation)-[:APPEARS_IN]->(targetContext:Context)
    MATCH (sourceContext)-[:ASSOCIATED_WITH]->(targetContext)
    WITH idiom.expression AS idiom,
        idiom.language AS sourceLanguage,
        idiom.isIdiomVerified AS isIdiomVerified,
        translation.language AS targetLanguage,
        translation.expression AS translation,
        sourceContext.phrase AS examplePhraseSourceLanguage,
        targetContext.phrase AS examplePhraseTargetLanguage
    WITH sourceLanguage, idiom, isIdiomVerified, targetLanguage,
        COLLECT({
            translation: translation,
            examplePhraseSourceLanguage: examplePhraseSourceLanguage,
            examplePhraseTargetLanguage: examplePhraseTargetLanguage
        }) AS translations
    RETURN {
        isIdiom: true,
        isOffensive: false,
        isIdiomVerified: isIdiomVerified,
        idiom: idiom,
        favorite: true,
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
        translations: translations
        } AS result
`;

const fetchTranslationFromAdmin = `
    MATCH (u:User {admin: true})-[:HAS_VOCABULARY]->(v:Vocabulary)-[:CONTAINS_IDIOM]->(idiom:Idiom)
    WHERE toLower(idiom.expression) CONTAINS toLower($idiom)
    MATCH (idiom)-[:TRANSLATES_INTO]->(translation:Idiom)
    MATCH (idiom)-[:APPEARS_IN]->(sourceContext:Context)
    MATCH (translation)-[:APPEARS_IN]->(targetContext:Context)
    MATCH (sourceContext)-[:ASSOCIATED_WITH]->(targetContext)
    WITH idiom.expression AS idiom,
        idiom.language AS sourceLanguage,
        idiom.isIdiomVerified AS isIdiomVerified,
        translation.language AS targetLanguage,
        translation.expression AS translation,
        sourceContext.phrase AS examplePhraseSourceLanguage,
        targetContext.phrase AS examplePhraseTargetLanguage
    WITH sourceLanguage, idiom, isIdiomVerified, targetLanguage,
        COLLECT({
        translation: translation,
        examplePhraseSourceLanguage: examplePhraseSourceLanguage,
        examplePhraseTargetLanguage: examplePhraseTargetLanguage
        }) AS translations
    RETURN {
        isIdiom: true,
        isOffensive: false,
        isIdiomVerified: isIdiomVerified,
        idiom: idiom,
        favorite: false,
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
        translations: translations
    } AS result
`;

const fetchTranslationFromGemini = (idiom) => {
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
    return prompt;
};

const fetchMoreContextsFromGemini = (idiom, currentTranslations) => {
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

        Requirements:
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

        Wrap the idiom in << >> in both source and target sentences.

        Now return only the JSON array with the new example phrases.
    `;

  return prompt;
};

module.exports = {
    fetchTranslationFromUser,
    fetchTranslationFromAdmin,
    fetchTranslationFromGemini,
    fetchMoreContextsFromGemini,
};