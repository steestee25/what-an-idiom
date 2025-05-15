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
