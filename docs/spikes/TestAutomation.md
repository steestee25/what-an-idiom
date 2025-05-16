# System Testing and Mocking Server Responses

### Exploration phase

To explore the possibility of automating system tests and mocking server responses, we began by reviewing the [React Native Documentation](https://reactnative.dev/docs/testing-overview#links), which generally recommends the following testing tools:

* Jest
* Detox
* Appium
* Maestro

### Detox

#### Challenges of using Detox

Our initial consideration was **Detox** due to its strong support for end-to-end testing.
However, Detox required setting up an emulator on the CI/CD pipeline and based on their documentation and [available tutorials](https://medium.com/wix-engineering/how-to-execute-android-ui-tests-on-ci-and-stay-alive-eb9089d88c1f), the setup process proved to be both complex and not feasible for our current needs.

### BrowserStack

Before exploring other testing tools, we prioritized identifying a testing platform that supports execution on both emulators and real physical devices. After evaluating multiple options, we selected **BrowserStack**, which provides extensive device coverage.
To streamline tool compatibility, we then cross-referenced BrowserStack’s supported frameworks. During this process, we identified that **Maestro** was not currently supported by BrowserStack. Consequently, we proceeded with **Appium**, given its potential to fulfill our testing and mocking requirements

### Appium

#### Challenges of using Appium
* While Appium functioned reliably in our local development environment which effectively interacts with the real server, we encountered critical issues when attempting to implement response mocking (which is the core functionality we required) via the [appium-interceptor-plugin](https://github.com/AppiumTestDistribution/appium-interceptor-plugin) — a plugin essential for intercepting and modifying network responses during test execution. Unfortunately, the plugin failed to operate correctly and therefore we would have been required to continue using the actual server rather than a mocked version, which would have made the solution unreliable.


* Moreover, Appium's local setup involved a series of additional dependencies, including the installation  several plugins and the installation of [certificates](https://github.com/AppiumTestDistribution/appium-interceptor-plugin/blob/master/docs/certificate-installation.md) on test devices. These certificates could not be installed on BrowserStack's emulated or physical devices, further complicating the testing process.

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

---