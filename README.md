# WAI! - What An Idiom!

## Team members

- Qazim Toska, 847361
- Stefano Molari, 866317

## Description

The project consists of a mobile application that allows users to learn the meaning 
of **idiomatic expressions** in English, helping them expand their vocabulary 
and improve their language proficiency.  

The user focuses on topics of interest such as TV series, technology, science, finance, and similar subjects, integrating learning also through *memory games*.

## Architecture

![Architecture](assets/architecture.png)

### Overview

**What An Idiom!** is a mobile application that allows users to translate idioms from English to Italian. The app prioritizes translations from the database, if present, but can also fetch translations from an external API when necessary. To enhance user experience, caching is implemented on the mobile device.

### Architecture Description

The application follows a **React Native** frontend with a **Node.js backend** deployed on **Vercel**. It integrates multiple external services to ensure a seamless translation experience.

#### **Components**

1. **Frontend (React Native)**
    - Users interact with the application via a mobile interface.
    - Translations are cached locally to improve performance.
2. **Backend (Node.js on Vercel)**
    - Handles API requests from the mobile application.
    - Checks for translations in the **Neo4j Aura** database.
    - If a translation is unavailable, fetches it from the **Gemini API**.
    - Returns the translation to the frontend.
3. **Database (Neo4j Aura)**
    - Models users, along with their vocabulary and idiom collections.
    - Optimized for efficient querying and traversal.
4. **Authentication (Clerk)**
    - Users can log in using their Google account.
    - Ensures secure access.
5. **External Translation API (Gemini API)**
    - Provides idiom translations when not available in the database.

#### **Workflow**

1. The user logs in using **Clerk** authentication.
2. The mobile app checks the local **cache** for the requested idiom translation.
3. If not found, a request is sent to the **Node.js backend (Vercel)**.
4. The backend queries the **Neo4j Aura database** for translations.
5. If a translation is found in the database, it is returned to the frontend.
6. If not found, the backend fetches the translation from **Gemini API** and returns it to the frontend.
7. The mobile app caches the response for improved performance in future requests.

### **Technology Stack**

| Component | Technology Used |
| --- | --- |
| **Frontend** | React Native |
| **Backend** | Node.js (Vercel) |
| **Database** | Neo4j Aura |
| **Authentication** | Clerk (Google Login) |
| **Translation API** | Gemini API |
| **Caching** | Local storage (Mobile) |


### Testbook for manual system tests
Testbook for manual system tests [here](https://docs.google.com/spreadsheets/d/1udZGyxVaPIt7ArvuA53FtFdMSNGt2-1Qk07eXRvRmrI/edit?usp=sharing)

### WAI - Application demo
Video of application demo [here](https://drive.google.com/file/d/183wY-H1rgNtABMUO6piBqcTnvxF2VFqF/view?usp=sharing)

### WAI - Screenshots of application screens
Screenshots of application screens [here](https://drive.google.com/drive/folders/1mePjXUGubqf-eLZC05ydd8kZMzg7THEe?usp=sharing)

### Image Credits

Smartphone image in the architecture taken from [here](https://it.freepik.com/vettori-gratuito/stile-piatto-dello-smartphone_95230902.htm#fromView=search&page=1&position=22&uuid=146a0bd0-3c37-4055-802d-5902e09f5213&query=smartphone+illustration)

No results for translation image taken (and modified) from [here] (https://storyset.com/illustration/404-error-lost-in-space/amico)

No results in filtering idioms or collections taken (and modified) from [here] (https://storyset.com/illustration/search/rafiki)