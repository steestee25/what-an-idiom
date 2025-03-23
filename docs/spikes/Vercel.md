# Vercel Study

## Vercel Fundamentals
Official documentation: [here](https://vercel.com/docs)

Vercel provides a cloud-based infrastructure that acts like a server, but without you having to manage any hardware or traditional server setups. It automatically handles scaling, deployment, and security, so your applications run efficiently and are accessible globally.

### Infrastructure Automation
- Vercel integrates well with services like GitHub and GitLab in order to manage different software versions
- Vercel analyzes your code to install dependencies and build your app
- Vercel generates necessary cloud infrastructure and manages domains so that you can access your app through a URL

### Security
Vercel helps protect your web application and prevent unwanted traffic.

- **Platform Firewall**: Vercel automatically blocks malicious requests and unwanted bots before they reach your application
- **DDoS Protection**: Vercel protects your application from traffic spikes caused by Distributed Denial of Service (DDoS) attacks
- **Web Application Firewall**: Vercel allows you to define custom rules to protect from common attacks, web scrapers, and other unwanted traffic.

## Projects and Deployments
Official documentation: [here](https://vercel.com/docs/getting-started-with-vercel/projects-deployments)

To get started with Vercel, it's helpful to understand projects and deployments:

- **Projects**: A project is the application that you have deployed to Vercel. You can have multiple projects connected to a single repository and multiple deployments for each project. You can view all your projects on the dashboard, and configure your settings through the project dashboard
- **Deployments**: A deployment is the result of a successful build of your project. A deployment is triggered when you import an existing project or template, or when you push a Git commit through your connected integration or use `vercel deploy` from the CLI. Every deployment generates a URL automatically, in order for you to access that deployment. This URL is publicly accessible by default, but you can configure it to be private using deployment protection.

Note: Every time you create a new project or push a commit to a project, Vercel will build your project. Vercel automatically configures the build, based on your framework, but you can also configure it as needed. The build step is the first step of the deployment process.

### URL Components
Generated URLs are comprised of several different pieces of data associated with the underlying deployment. Varying combinations of the following information may be used to generate a URL:

![URL Components](assets/vercel-url.svg)

#### Generated from Git
When you are working with Git, Vercel will automatically generate a URL for the following:

- **The commit**: This URL will always show you a preview of changes from that specific commit. This is useful for sharing a specific version of your project at a point in time. The URL has the following structure:
`<project-name>-<unique-hash>-<scope-slug>.vercel.app`
- **The branch**: The URL generated from a Git branch will always show you the most recent changes for the branch and won't change if you push new commits to the branch. For this reason, this format is ideal for sharing with team members during your review process. The URL has the following structure:
`<project-name>-git-<branch-name>-<scope-slug>.vercel.app`

#### Generated with Vercel CLI
To access the URL for a successful deployment from Vercel CLI, you can save the standard output of the deploy command. The generated URL will have the following structure:
`<project-name>-<scope-slug>.vercel.app;`

If the deployment is created on a Team, you can also use the URL specific to the deployment's author. It will have the following structure:
`<project-name>-<author-name>-<scope-slug>.vercel.app;`

This allows you to stay on top of the latest change deployed by a particular member of a team within a specific project.

##### Truncation and Anti-phishing protection
If more than 63 characters are present before the `.vercel.app` suffix for a generated URL, they will be truncated.

If your `<project-name>` resembles a regular web domain, it may be shortened to avoid that resemblance. For example, `www-company-com` would be changed to just `company`. This is done to prevent an accidental trigger of anti-phishing protection built into web browsers that protect the user from visiting domains that look roughly like other domains they visit.

## Import an Existing Project in  Vercel
Official documentation: [here](https://vercel.com/docs/getting-started-with-vercel/import)

Create a new project on Vercel by importing your existing project.
1. **Connect to your Git provider**: On the New Project page, under the **Import Git Repository** section, select the **Git** provider that you would like to import your project from. Then,follow the prompts to sign in to either your *GitHub*, *GitLab*, or *BitBucket* account
2. **Import your repository**: Find the repository in the list that you would like to import and select **Import**
3. **Optionally, configure any settings**: Vercel will automatically detect the framework and any necessary build settings. However, you can also configure the Project settings at this point including the build and output settings and Environment Variables (these can also be set later). 
    - To update the *framework*, *build command*, *output directory*, *install command*, or *development command*, expand the **Build & Output Settings** section and update as needed.
    - To set environment variables, expand the Environment Variables section and either paste or copy them in.
    - You can also configure additional properties by adding a `vercel.json` to your project. You can either do this now, before you deploy, or add it later and redeploy your project
4. **Deploy your project**: Press the Deploy button. Vercel will create the Project and deploy it based on the chosen configurations
5. **View Deployment**: To view your deployment, select the Project in the dashboard and then select the **Domain**. This page is now visible to anyone who has the URL.

## Using Express.js with Vercel
Official documentation: [here](https://vercel.com/guides/using-express-with-vercel)
`Express.js` is a popular server framework used with `Node.js` and it is possible to deploy `Express.js` applications to Vercel.

### Deploying on Vercel using an Existing Project
1. **Create a new project**: In your terminal, create a new directory and initialize your project:
    ```
    mkdir new-express-project 
    cd new-express-project 
    npm init -y
    ```
    These commands create a new project directory and a `package.json` file with default settings
2. **Install Express.js**: Add Express to your project:
    ```
    npm install express
    ```
3. **Set up your Express.js app**: Create a directory named /api. Inside /api, create a file named index.ts. This will be your main server file.
4. **Initialize an Express.js server**: Edit your index.ts with the following code to set up a basic Express.js server:
    ```
    const express = require("express");
    const app = express();

    app.get("/", (req, res) => res.send("Express on Vercel"));

    app.listen(3000, () => console.log("Server ready on port 3000."));

    module.exports = app;
    ```
    This code will:
    - Define the base route /
    - Return Express on Vercel when it’s called
    - And start the Express.js server running on port 3000
5. **Configure your project for Vercel**: By using a `vercel.json` file, you can control how Vercel configures your application. For our application, we’re going to tell Vercel to route all incoming requests to our /api folder. To configure this, create a vercel.json file in the root of your project and add the following code:
    `{ "version": 2, "rewrites": [{ "source": "/(.*)", "destination": "/api" }] }`
6. **Run your application locally**: You can replicate the Vercel deployed environment locally by using the Vercel CLI. This allows you to test how your application will run as if it were running on Vercel, even before you deploy. To get started, you need to install the Vercel CLI by running the following command in your terminal:
    `npm i -g vercel`
Next, login to Vercel to authorize the Vercel CLI to run commands on your Vercel account.
    `vercel login`
Now you use the local development command, which will also execute the `vercel.json` configuration you created above.
    `vercel dev`
Running vercel dev will ask you some questions. You can answer however you like, but the defaults will suffice. This process will also create a new Vercel Project, but this will not make your Express.js app publicly accessible yet. We’ll get to that later. When you’re done answering questions, you should now have a locally running server on `http://localhost:3000` where you can test how your application works before you deploy to Vercel.

7. **Deploy on Vercel**: There are several ways you can deploy a project on Vercel, some of which include:
    - Vercel CLI
    - Creating a new project in the Vercel dashboard
    - Connecting your Git repo to Vercel

When you’re ready to make your Express.js application live and publicly accessible, you can run the `vercel` command to create a deployment.
This will upload your application to Vercel, build it, and deploy it. When the command is finished, it will give you a URL to your application. This will create your first deployment for your project.

From this point forward, running vercel again will create a Vercel Preview Deployment. This will give you a different URL to your application where you can test you changes live on Vercel and share this link with others to test.

When you are ready to make the latest changes live on your production URL, you can run vercel `—dev or vercel promote [url]`.
