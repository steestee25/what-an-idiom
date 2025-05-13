# Reverso API Study
The following knowledge has been produced starting off from the [reverso-api](https://www.npmjs.com/package/reverso-api) documentation and with empirical trials to see what information we could extract with specific API requests, that best fit our needs.

### Installing

```
$ npm i reverso-api
```

### Usage

```
const Reverso = require('reverso-api')
const reverso = new Reverso()
```

### Trials

We are particulary interested in the context translations that [reverso.net](https://www.reverso.net/traduzione-testo) produces in their *Context* section.

For this purpose we started using the website by placing the same test string, that we will use in the majority of our examples, which is *sharpest tool in the shed*.

#### Translation From Translations page
We can clearly see that if you translate it from the *Translation* page, the literal meaning is being shown (in italian in our examples), which is: *attrezzo più affilato nel capannone*.

#### Translation From Context Page
So we tried from the *Context* page of the official Reverso website, and in this case the obtained result is a list of translations, with the first one being the one we are interested in. In fact, for **sharpest tool in the shed**, we obtain:
- **una cima** (referred to someone who is very intelligent)
- matita più appuntita del  astuccio

#### Replicating results with the library

By exploiting the *reverso-api* we wanted to get a result similar to the one obtained in the second approach.

We noticed that making a call to the `getTranslation` endpoint returned an object comprehensive of all the information we were interested in retrieving.

For example, the following call:

```
reverso.getTranslation(
    'sharpest tool in the shed',
    'english',
    'italian',
    (err, response) => {
        if (err) throw new Error(err.message)

        console.log(response)
    }
)
```

Produced in output the object:

```
{
  ok: true,
  text: 'sharpest tool in the shed',
  source: 'english',
  target: 'italian',
  translations: [ 'attrezzo più affilato nel capannone', 'una cima' ],
  detected_language: 'eng',
  voice: '...',
  context: { examples: [ [Object] ], rude: false }
}
```

From which we notice that the `translations` array (also from other trials) always contains the literal translation in the first position, while having the contextual translations in the next positions (if present).

By expanding `context` we can see that also the contextual phrases in source language as well as destination language are visible, as well as the indices and pedices that specify where the idiom's translation occurs in the phrase.

```
{
  id: 0,
  source: "Sure, we both know you're not the sharpest tool in the shed, but that's why we're partners, remember?",
  target: 'Certo, sappiamo entrambi che non sei proprio una cima, ma... proprio per questo siamo soci, ricordi?',
  source_phrases: [ { phrase: 'sharpest tool in the shed', offset: 34, length: 25 } ],
  target_phrases: [ { phrase: 'una cima', offset: 45, length: 8 } ]
}
```

### reverso-api repository

We also took a look at the [Github repository](https://github.com/s0ftik3/reverso-api) of the reverso-api library, to better understand how these calls were made.

The directory `reverso-api/src/` contains the core component of the library, which is `reverso.js`.

We could replicate the logic behind each endpoint of interest to achieve the same results without relying on this library. However, to minimize time spent on error handling and potentially take advantage of additional features in the future, such as *spell-check*, we have decided to use it.

### Conclusion

We decided to adopt the reverso-api library in our project as it aligns with our needs and it is simple to use.