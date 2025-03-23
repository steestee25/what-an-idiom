# React Native Study

## React Fundamentals

Official documentation: [here](https://reactnative.dev/docs/intro-react)

### Curly braces

We can think of curly braces as creating a portal into JS functionality in our JSX components.

### Props

Props is short for *"properties"*. Props let you customize React components. For example, here you pass each `<Cat>` a different `name` for `Cat` to render:

```
import React from 'react';
import {Text} from 'react-native';

const getFullName = (
  firstName: string,
  secondName: string,
  thirdName: string,
) => {
  return firstName + ' ' + secondName + ' ' + thirdName;
};

const Cat = () => {
  return <Text>Hello, I am {getFullName('Rum', 'Tum', 'Tugger')}!</Text>;
};

export default Cat;
```

## Render and Commit

Official documentation: [here](https://react.dev/learn/render-and-commit)

Before components are displayed on screen, they must be rendered by React.

### Step 1: Trigger a render

There are two reasons for a component to render:
- It’s the component’s initial render.
- The component’s (or one of its ancestors’) state has been updated (using the `set` function)

### Step 2: Recursive rendering

The rendering process is recursive: if the updated component returns some other component, React will render that component next, and if that component also returns something, it will render that component next, and so on. The process will continue until there are no more nested components and React knows exactly what should be displayed on screen.


## Built-in React Hooks

Official documentation: [here](https://react.dev/reference/react/hooks)

### State Hooks (useState)

```
useState(initialState)
```

`useState` is a React Hook that lets you add a **state variable** to your component.

The convention is to name state variables like `[something, setSomething]` using array destructuring.

### Usage

```
import { useState } from 'react';

function MyComponent() {
  const [age, setAge] = useState(28);
  const [name, setName] = useState('Taylor');
  const [todos, setTodos] = useState(() => createTodos());
  // ...
```

#### Parameter

`initialState`: the value you want the state to be initially. 

This argument is ignored after the initial render.

#### Returns

`useState` returns an array with exactly two values:

1. The current state. During the first render, it will match the `initialState` you have passed.
2. The set function that lets you update the state to a different value and trigger a re-render.

**Note**: the `set` function **only updates the state variable for the next render**. If you read the state variable after calling the set function, you will still get the **old value** that was on the screen before your call.

#### Usage

To update what’s on the screen, call the `set` function with some next state:

```
function handleClick() {
  setName('Robin');
}
```

React will store the next state, render your component again with the new values, and update the UI.

### Ref Hooks

```
import { useRef } from 'react';

function MyComponent() {
  const intervalRef = useRef(0);
  const inputRef = useRef(null);
  // ...
```

By using a ref, you ensure that:

- You can **store information** between re-renders (unlike regular variables, which reset on every render).
- Changing it **does not trigger a re-render** (unlike state variables, which trigger a re-render).
- The **information is local** to each copy of your component (unlike the variables outside, which are shared).

### Effect Hooks

Effects let a component **connect to and synchronize with external systems**.

`useEffect` connects a component with an external system.

**Note:** don’t use Effects to orchestrate the data flow of your application. If you’re not interacting with an external system, you might not need an Effect.

#### Usage

`useEffect(setup, dependencies?)`

Example:

```
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);
  // ...
}
```

##### Parameters
- `setup`: the function with your Effect's logic.
- optional `dependencies`.

###### Passing a dependency array

If you specify the dependencies, your Effect runs **after the initial render and after re-renders with changed dependencies**.

```
useEffect(() => {
  // ...
}, [a, b]); // Runs again if a or b are different
```

###### Passing an empty dependency array

If your Effect truly doesn’t use any reactive values, it will only run **after the initial render**.

```
useEffect(() => {
  // ...
}, []); // Does not run again (except once in development)
```

**Note**: even with empty dependencies, setup and cleanup will run one extra time in development to help you find bugs.

###### Passing no dependency array at all

If you pass no dependency array at all, your Effect runs **after every single render (and re-render)** of your component.

```
useEffect(() => {
  // ...
}); // Always runs again
```

Below is another section that follows the same style and includes references to the official documentation. This section covers different UI components from React Native.
  
## React Native UI Components

Official documentation: [here](https://reactnative.dev/docs/components-and-apis)

React Native provides a variety of **built-in UI components** that let you structure and style your application. These components are designed to work across different platforms (iOS and Android) and serve as building blocks for creating interactive UIs.

### Common UI Components

- **`View`**: The fundamental container for layout. Similar to a `div` in web development.
- **`Text`**: Displays text with various styles.
- **`Image`**: Renders images from various sources (network, local, etc.).
- **`ScrollView`**: A scrolling container that can host multiple child components and views.
- **`FlatList`** and **`SectionList`**: Optimized list components for large data sets, providing efficient scrolling and rendering.

### Usage

```jsx
import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';

const MyUIExample = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>My React Native UI</Text>
      <Image
        source={{ uri: 'https://example.com/myimage.jpg' }}
        style={styles.image}
      />
      <View style={styles.box}>
        <Text>This is a box component inside a View.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 50,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
    marginBottom: 10,
  },
  box: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    marginBottom: 10,
  },
});

export default MyUIExample;
```

- `ScrollView` is used to create a scrollable container.  
- `Text` displays text.  
- `Image` loads an image from a URL.  
- `View` serves as a container for layout and styling.  


## Event Handling & User Interactions
React components respond to user interactions by attaching event handlers directly within JSX. Much like passing props, you assign functions to events (e.g., `onPress` for buttons in React Native) to handle user actions.
Official documentation: [here](https://reactnative.dev/docs/handling-touches)

### Usage

```jsx
import React, { useState } from 'react';
import { Button, Text, View } from 'react-native';

const ClickCounter = () => {
  const [count, setCount] = useState(0);

  const handlePress = () => {
    setCount(count + 1);
  };

  return (
    <View>
      <Text>You clicked {count} times</Text>
      <Button title="Click me!" onPress={handlePress} />
    </View>
  );
};

export default ClickCounter;
```

- The `Button` component’s `onPress` prop is used to trigger the `handlePress` function.  
- Each press updates the state, causing a re-render with the new count.  

## Conditional Rendering & List Rendering
React uses JavaScript expressions within curly braces to decide what should be rendered. This approach is key for both conditionally displaying content and dynamically rendering lists. 
Official documentation: [here](https://react.dev/learn/conditional-rendering) and [here] (https://react.dev/learn/rendering-lists).

### Conditional Rendering

You can use conditional expressions (like the ternary operator or the logical `&&` operator) to display content based on the component's state.

#### Usage

```jsx
import React, { useState } from 'react';
import { Text, View, Button } from 'react-native';

const Greeting = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <View>
      {isLoggedIn ? (
        <Text>Welcome back!</Text>
      ) : (
        <Text>Please sign in.</Text>
      )}
      <Button
        title={isLoggedIn ? 'Log Out' : 'Log In'}
        onPress={() => setIsLoggedIn(!isLoggedIn)}
      />
    </View>
  );
};

export default Greeting;
```
- The ternary operator (`condition ? true : false`) is used to decide which `<Text>` element to render based on `isLoggedIn`.  
- This pattern is straightforward when there are exactly two outcomes.

### List Rendering

Rendering lists in React involves mapping over an array and returning JSX elements. Remember to assign a unique `key` prop for each element to help React track updates.

#### Usage

```jsx
import React from 'react';
import { Text, View } from 'react-native';

const TodoList = () => {
  const todos = ['Learn React Native', 'Write Documentation', 'Test Components'];

  return (
    <View>
      {todos.map((todo, index) => (
        <Text key={index}>{todo}</Text>
      ))}
    </View>
  );
};

export default TodoList;
```

- The `todos` array is mapped to create a `<Text>` component for each item.
- A unique `key` (here, the index is used for simplicity) is provided for each element.
- For more advanced cases, consider using a unique identifier instead of the index.  