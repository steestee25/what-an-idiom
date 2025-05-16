const { SchemaType } = require("@google/generative-ai");

const idiomSchema = {
    type: "object",
    properties: {
        isIdiom: {type: "boolean"},
        isIdiomVerified: {type: "boolean"},
        isOffensive: {type: "boolean"},
        idiom: {type: "string"},
        sourceLanguage: {type: "string"},
        targetLanguage: {type: "string"},
        translations: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    translation: {
                        type: "string"
                    },
                    examplePhraseSourceLanguage: {
                        type: "string"
                    },
                    examplePhraseTargetLanguage: {
                        type: "string"
                    }
                },
                required: ["translation", "examplePhraseSourceLanguage", "examplePhraseTargetLanguage"]
            },
            minItems: 1,
            maxItems: 3
        }
    },
    required: ["idiom", "sourceLanguage", "targetLanguage", "translations"]
};

const translationSchema = {
    description: "Object that contains the searched idiom and a list of translation objects",
    type: SchemaType.OBJECT,
    properties: {
        isIdiom: {
            type: SchemaType.BOOLEAN,
            description: "Flag indicating whether the input is an idiom or not",
            nullable: false,
        },
        isOffensive: {
            type: SchemaType.BOOLEAN,
            description: "Flag indicating whether the input is offensive or not",
            nullable: false,
        },
        isIdiomVerified: {
            type: SchemaType.BOOLEAN,
            description: "Flag indicating whether the input is coming from Gemini or not (must return always false)",
            nullable: false
        },
        idiom: {
            type: SchemaType.STRING,
            description: "Spell-checked searched idiom",
            nullable: false,
        },
        sourceLanguage: {
            type: SchemaType.STRING,
            enum: ["eng", "ita"],
            description: "Source language of the searched idiom",
            nullable: false,
        },
        targetLanguage: {
            type: SchemaType.STRING,
            enum: ["eng", "ita"],
            description: "Translations' language",
            nullable: false,
        },
        translations: {
            description: "List of translation objects",
            type: SchemaType.ARRAY,
            minItems: 1,
            maxItems: 3,
            items: {
                type: SchemaType.OBJECT,
                properties: {
                    translation: {
                        type: SchemaType.STRING,
                        description: "Idiom's translation (whith first letter capitalized)",
                        nullable: false,
                    },
                    examplePhraseSourceLanguage: {
                        type: SchemaType.STRING,
                        description: "Example phrase in source language that contains the idiom",
                        nullable: false,
                    },
                    examplePhraseTargetLanguage: {
                        type: SchemaType.STRING,
                        description: "Example phrase in target language that contains the translated idiom",
                        nullable: false,
                    }
                },
                required: ["translation", "examplePhraseSourceLanguage", "examplePhraseTargetLanguage"],
                propertyOrdering: ["translation", "examplePhraseSourceLanguage", "examplePhraseTargetLanguage"]
            }
        }
    },
    required: ["isIdiom", "isIdiomVerified", "isOffensive", "idiom", "sourceLanguage", "targetLanguage", "translations"],
    propertyOrdering: ["isIdiom", "isOffensive", "idiom", "sourceLanguage", "targetLanguage", "translations"]
};

const moreContextsSchema = {
    description: "List of translation objects",
    type: SchemaType.ARRAY,
    minItems: 2,
    maxItems: 2,
    items: {
        type: SchemaType.OBJECT,
        properties: {
            translation: {
                type: SchemaType.STRING,
                description: "Idiom's translation (whith first letter capitalized)",
                nullable: false,
            },
            examplePhraseSourceLanguage: {
                type: SchemaType.STRING,
                description: "Example phrase in source language that contains the idiom",
                nullable: false,
            },
            examplePhraseTargetLanguage: {
                type: SchemaType.STRING,
                description: "Example phrase in target language that contains the translated idiom",
                nullable: false,
            }
        },
        required: ["translation", "examplePhraseSourceLanguage", "examplePhraseTargetLanguage"],
        propertyOrdering: ["translation", "examplePhraseSourceLanguage", "examplePhraseTargetLanguage"]
    }
};

module.exports = {
    idiomSchema,
    translationSchema,
    moreContextsSchema,
};