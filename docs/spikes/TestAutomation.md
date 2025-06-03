# System Testing and Mocking Server Responses

### Exploration phase

To explore the possibility of automating system tests and mocking server responses, the process began by reviewing the [React Native Documentation](https://reactnative.dev/docs/testing-overview#links), which generally recommends the following testing tools:

* Jest
* Detox
* Appium
* Maestro

### Detox

#### Challenges of using Detox

**Detox** was initially considered due to its strong support for end-to-end testing.
However, it **required setting up an emulator on the CI/CD pipeline** and based on documentation provided by Detox developers and [available tutorials](https://medium.com/wix-engineering/how-to-execute-android-ui-tests-on-ci-and-stay-alive-eb9089d88c1f), the setup process proved to be both complex and not feasible given the current needs of this project.

### BrowserStack

Before exploring other testing tools, the priority was to identify a testing platform that supports execution on both emulators and real physical devices. After evaluating multiple options, **BrowserStack** was chosen for its broad device coverage.
To streamline tool compatibility, BrowserStack’s list of supported frameworks was reviewed. During this process, it was found that **Maestro** was not currently supported by BrowserStack. Consequently, **Appium** was selected for its ability to fulfill the project's testing and mocking requirements.

### Appium

#### Challenges of using Appium
* While Appium functioned reliably in the local development environment which effectively interacts with the real server, critical issues arose when attempting to implement response mocking (which is the core functionality required) via the [appium-interceptor-plugin](https://github.com/AppiumTestDistribution/appium-interceptor-plugin) — a plugin essential for intercepting and modifying network responses during test execution. Unfortunately, the plugin failed to operate correctly and therefore **test would have been forced to rely on the actual server rather than a mocked version**, which would have made the solution unreliable.

* Moreover, Appium's local setup involved a **series of additional dependencies**, including the installation several plugins and the installation of [certificates](https://github.com/AppiumTestDistribution/appium-interceptor-plugin/blob/master/docs/certificate-installation.md) on test devices. These certificates could not be installed on BrowserStack's emulated or physical devices, further complicating the testing process.


#### Working local Appium tests (with the real server)
```
import { remote } from 'webdriverio';
import { expect } from 'chai';

describe('Login tests (local Appium)', function() {
  this.timeout(30000); // allow up to 30s per test

  let driver;

  before(async () => {
    driver = await remote({
      protocol: 'http',
      hostname: '127.0.0.1',
      port: 4723,
      path: '/wd/hub',
      capabilities: {
        platformName: 'Android',
        "appium:platformVersion": '14',
        "appium:deviceName": 'deviceName',
        "appium:noReset": true,
        "appium:app": './app-release.apk',
        'appium:automationName': 'UiAutomator2'
      },
    });
  });

  after(async () => {
    if (driver) {
      await driver.deleteSession();
    }
  });

  it('should display login screen', async () => {
    // Wait for the element by exact text
    const titleEl = await driver.$(`android=new UiSelector().text("What An Idiom!")`);
    await titleEl.waitForExist({ timeout: 10000 });

    const text = await titleEl.getText();
    expect(text).to.equal('What An Idiom!');
  });

  it('should retrieve translations', async () => {
    const input = await driver.$(`android=new UiSelector().text("Insert idiomatic expression...")`);
    await input.waitForExist({ timeout: 10000 });
    await input.click();
    await input.setValue("Bailout money");

    // Locate and click the Search button
    const btn = await driver.$(`android=new UiSelector().text("Search")`);
    await btn.waitForExist({ timeout: 10000 });
    await btn.click();

    // Wait for and validate the result
    const result = await driver.$(`android=new UiSelector().textContains("• Aiuti di Stato")`);
    await result.waitForExist({ timeout: 10000 });

    const resultText = await result.getText();
    expect(resultText).to.equal("• Aiuti di Stato");
  });
});
```

The included **Appium test code** demonstrates the current extent to which automated system testing can be executed locally, even in the absence of network response mocking.

This example serves the following purposes:

1. **Validation of local functionality**:
   The code confirms that Appium is capable of executing basic UI and functional tests against a live server in a local development environment. It verifies that a test session can be initiated successfully, the application can be launched on a device, and both static UI elements and dynamic server responses can be validated.

2. **Illustration of lmitations without mocking**:
   Although the test suite executes correctly, it **depends on live server responses**. This **exposes the tests to external variability** such as network latency, server downtime, ... — factors that diminish the reliability and determinism expected in automated system tests.

3. **Contextualization of the appium-interceptor-plugin requirement**:
   The test cases highlight the critical role of the `appium-interceptor-plugin`, which was intended to simulate and intercept network responses. Due to the plugin's failure in the current setup, response mocking could not be incorporated.

In summary, the code serves as a practical reference point representing the **maximum achievable test automation under the current constraints**. It provides insight into both the current capabilities and the specific technical gaps that prevent the full implementation of end-to-end system testing with mocked server responses.

---

### Conclusion

At the current stage, fully automating system testing with mocked server responses for the React Native application presents several limitations and can only be partially achieved under specific conditions.

* **Using Detox** is not feasible within the CI/CD pipeline due to the complexity of setting up and maintaining emulators in that environment. 

* **Using Appium locally** allows for automating tests which interacts with the real server; however, the key requirement — mocking server responses — relies on the `appium-interceptor-plugin`, which does not work correctly. It also requires several plugins and installing certificates on the test devices. While this is manageable on local devices, it is **not possible on BrowserStack**, due to their platform restrictions.


In summary:

* **Locally**, automation and mocking are possible *to an extent*, but only without mocking server responses.
* **In the cloud (BrowserStack)** is **not possible**, due platform limitations (cannot install several plugins and certificates on emulators and real physical devices).

Therefore, **mocked end-to-end system testing is not fully feasible with the current infrastructure**. It could only be pursued in a limited local setup with several compromises and manual configurations. 

