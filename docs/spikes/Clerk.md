# Clerk Study

## Clerk Fundamentals
The main objective of Clerk is providing **user authentication** made easy and secure.
As a matter of fact, Clerk offers simple and secure user authentication, complete with everything you need out-of-the-box to provide a secure experience for your users.

### Characteristics
- **Soc 2 Type 2**: Clerk follows the highest standards in security compliance to ensure your customer data stays safe
- **HIPAA**: Clerk complies with the Health Insurance Portability and Accountability Act (HIPAA). This means it’s safe to store even the most sensitive user data
- **Bot & Brute force detection**: Let Clerk worry about every emergent security attack vector, while you focus on building your business
- **Password leak protection**: Enforce best practices by configuring custom password policies, and leveraging automatic HaveIBeenPwned leak detection.

## Clerk and Expo
Official documentation: [here](https://clerk.com/docs/quickstarts/expo)
Note: Ensure that the Native API is enabled to integrate Clerk in your native application. 

1. **Install @clerk/clerk-expo**: The Clerk Expo SDK gives you access to prebuilt components, hooks, and helpers to make user authentication easier.

Run the following command to install the SDK:
`npm install @clerk/clerk-expo`

2. **Set your Clerk API keys**: 
    a. In the Clerk Dashboard, navigate to the API keys page.
    b. In the Quick Copy section, copy your Clerk Publishable Key.
    c. Paste your key into your .env file.
    The final result should resemble the following:
    `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY`

3. **Add <ClerkProvider> to your root layout**: The <ClerkProvider> component provides session and user context to Clerk's hooks and components. It's recommended to wrap your entire app at the entry point with <ClerkProvider> to make authentication globally accessible. 

You must pass your Publishable Key as a prop to the <ClerkProvider> component.

Add the component to your root layout as shown in the following example:
```
import { ClerkProvider } from '@clerk/clerk-expo'
import { Slot } from 'expo-router'

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!

  if (!publishableKey) {
    throw new Error('Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to your .env file')
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      <Slot />
    </ClerkProvider>
  )
}
```

4. **Configure the token cache**:
Clerk stores the active user's session token in memory by default. In Expo apps, the recommended way to store sensitive data, such as tokens, is by using `expo-secure-store` which encrypts the data before storing it.

To use `expo-secure-store` as your token cache:

    a. Run the following command to install the library:
        `npm install expo-secure-store`
    b. Update your root layout to use the secure token cache:
        ```
        import { ClerkProvider } from '@clerk/clerk-expo'
        import { tokenCache } from '@clerk/clerk-expo/token-cache'
        import { Slot } from 'expo-router'

        export default function RootLayout() {
        const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!

        if (!publishableKey) {
            throw new Error('Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env')
        }

        return (
            <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
            <Slot />
            </ClerkProvider>
        )
        }
        ```
        Note: When a user signs out out with `signOut()`, Clerk will remove the user's session JWT from the token cache.

## Clerk Hooks
Official documentation: [here](https://clerk.com/docs/references/expo/overview)
The Expo SDK provides the following hooks:
- `useSSO()`: This hook is used to create a new SSO flow. It can be used in both web and native apps
- `useSSO()`: This hook enables you to store a user's password credentials on their device and subsequently use biometrics for sign-in. This enhances the user experience by allowing users to sign in using Face ID or another biometric authentication method during future sign-ins (Note: This hook isn't supported in web apps and can only be used in native apps).

Because the Expo SDK is built on top of the Clerk React SDK, you can use the hooks that the React SDK provides. These hooks include access to the Clerk object, User object, Organization object, and a set of useful helper methods for signing in and signing up.
- `useUser()`: The useUser() hook provides access to the current user's `User` object, which contains all the data for a single user in your application and provides methods to manage their account. This hook also allows you to check if the user is signed in and if Clerk has loaded and initialized
- `useClerk()`: The useClerk() hook provides access to the `Clerk` object, allowing you to build alternatives to any Clerk Component (Note: This composable should only be used for advanced use cases, such as building a completely custom OAuth flow or as an escape hatch to access to the Clerk object)
- `useAuth()`: The `useAuth()` hook provides access to the current user's authentication state and methods to manage the active session
- `useSignIn()`: The useSignIn() hook provides access to the `SignIn` object, which allows you to check the current state of a sign-in attempt and manage the sign-in flow. You can also use this to create a custom sign-in flow
- `useSignUp()`: The `useSignUp()` hook provides access to the `SignUp` object, which allows you to check the current state of a sign-up attempt and manage the sign-up flow. You can also use this to create a custom sign-up flow
- `useSession()`: The `useSession()` hook provides access to the current user's `Session` object, as well as helpers for setting the active session
- `useSessionList()`: The `useSessionList()` returns an array of Session objects that have been registered on the client device
useSessionList()
- `useOrganization()`: The `useOrganization()` hook retrieves attributes of the currently active organization
- `useOrganizationList()`: The `useOrganizationList()` hook provides access to the current user's organization memberships, invitations, and suggestions. It also includes methods for creating new organizations and managing the active organization.

## Clerk Components
Official documentation: [here](https://clerk.com/docs/references/expo/overview) and [here](https://clerk.com/docs/components/overview)

Clerk offers a comprehensive suite of components designed to seamlessly integrate authentication and multi-tenancy into your application. With Clerk components, you can easily customize the appearance of authentication components and pages, manage the entire authentication flow to suit your specific needs, and even build robust SaaS applications.

- `<ClerkProvider>`: The `<ClerkProvider>` component is required to integrate Clerk into your React application, providing session and user context to Clerk's hooks and components. The recommended approach is to wrap your entire app with `<ClerkProvider>` at the entry point to make authentication globally accessible. If you only need authentication for specific routes or pieces of your application, render `<ClerkProvider>` deeper in the component tree. This allows you to implement Clerk's functionality precisely where required without impacting the rest of your app.

### Authentication Components
- `<SignIn />`: The `<SignIn />` component renders a UI to allow users to sign in or sign up by default. The functionality of the `<SignIn />` component is controlled by the instance settings you specify in the Clerk Dashboard, such as sign-in and sign-up options and social connections. You can further customize your `<SignIn />` component by passing additional properties at the time of rendering
- `<SignOut>`: The `<SignUp />` component renders a UI for signing up users. The functionality of the `<SignUp />` component is controlled by the instance settings you specify in the Clerk Dashboard, such as sign-in and sign-up options and social connections. You can further customize your `<SignUp />` component by passing additional properties at the time of rendering
- `<GoogleOneTap>`: The `<GoogleOneTap />` component renders the Google One Tap UI so that users can use a single button to sign-up or sign-in to your Clerk application with their Google accounts. By default, this component will redirect users back to the page where the authentication flow started. However, you can override this with force redirect URL props or force redirect URL environment variables.
  

### Control Components
- `<ClerkLoaded>`: The `<ClerkLoaded>` component guarantees that the Clerk object has loaded and will be available under `window.Clerk`. This allows you to wrap child components to access the `Clerk` object without the need to check it exists
- `<ClerkLoading>`: The `<ClerkLoading>` renders its children while Clerk is loading, and is helpful for showing a custom loading state
- `<SignedIn>`: The `<SignedIn>` component offers authentication checks as a cross-cutting concern. Any children components wrapped by a `<SignedIn>` component will be rendered only if there's a User with an active Session signed in your application
- `<SignedOut>`: The `<SignedOut>` component offers authentication checks as a cross-cutting concern. Any child nodes wrapped by a `<SignedOut>` component will be rendered only if there's no User signed in to your application
- `<Protect>`: The `<Protect>` component is used for authorization. It only renders its children when the current user has the specified permission or role in the organization.

## Sign-up & Sign-in Overview
Official documentation: [here](https://clerk.com/docs/authentication/overview), [here](https://clerk.com/docs/authentication/social-connections/oauth) and [here](https://clerk.com/docs/authentication/enterprise-connections/overview)
Clerk supports multiple authentication strategies so that you can implement the strategy that makes sense for your users.

### Configuration
Configuring your application is done through the Clerk Dashboard. The Clerk Dashboard is where you, as the application owner, can manage your application's settings, users, and organizations. For example, if you want to enable *phone number authentication*, *multi-factor authentication*, *social providers like Google*, *delete users*, or *create organizations*, you can do all of this and more in the Clerk Dashboard. You can even invite other users to join your organization workspace and help configure and manage your application with you.

### SSO Authentication
SSO authentication allows users to sign in to your application using an existing account from an external identity provider (IdP), such as Google.

Clerk supports the following SSO types:
- **OAuth SSO**, also known as social connections or social providers: Clerk provides a wide range of social providers to ease your user's sign-up and sign-in processes. Some of them are *Apple*, *Atlassian*, *GitLab*, *Google*, *HuggingFace*, *Microsoft*, ...
- **Enterprise SSO**: Enterprise Single Sign-On (SSO) allows users to sign in seamlessly using their Identity Provider (IdP) credentials (e.g.,Azure AD, Okta, or Google Workspace) and have their user data synchronized with Clerk. Clerk supports multiple protocols for implementing Enterprise SSO, including SAML and OIDC.


## Security
Account security is Clerk's most important responsibility and the top concern of every feature we build. Maintaining best-practice account security has become too challenging and time-consuming for most organizations. Clerk has a secure-by-default philosophy. Their goal is to help customers overcome as many challenges as possible without additional configuration, and they work to avoid options that may lead to an insecure application.

This list shows some of the many protections included with Clerk and which are are included for every application by default.
- **Vulnerability disclosure policy**
- **XSS Leak Protection** 
- **CSRF Protection**
- **Fixation Protection**
- **Password protection and rules**
- **Brute force protection and user account locking**


