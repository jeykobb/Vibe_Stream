---
name: react-native-keyboard-layout
description: Implement keyboard-avoiding form screens in React Native (Expo) using KeyboardAvoidingView + ScrollView. Use this whenever building auth screens, signup/login forms, or any screen with text inputs where the keyboard would otherwise deform the layout. Also use when fixing keyboard-related layout issues on existing form screens. Do NOT use Keyboard.addListener or manual keyboard height tracking — the ScrollView approach handles it naturally.
---

# React Native Keyboard-Avoiding Form Layout

A proven pattern for form screens that properly handle keyboard opening without deforming the layout. Extracted from working auth screens (Login, Signup, ForgotPassword) that use this exact structure.

## The Core Problem

Using `KeyboardAvoidingView` alone with `justifyContent: 'space-between'` on the outer container causes layout compression when the keyboard opens — headers, form content, and footer text all get squished together because the padding gets added to the outer container, not the scroll content.

## The Solution

Three-layer nesting inside `SafeAreaView`:
1. `KeyboardAvoidingView` — platform-aware behavior, `flex: 1` only
2. `ScrollView` — `keyboardShouldPersistTaps="handled"`
3. `contentContainerStyle` — carries ALL padding and `justifyContent: 'space-between'`

The critical rule: **the outer container (`KeyboardAvoidingView`'s style) must NOT have `paddingHorizontal` or `justifyContent`**. Those go on `contentContainerStyle` only.

## Layout Structure

Always use this exact nesting:

```
SafeAreaView
  flex: 1, backgroundColor
  └── KeyboardAvoidingView
        behavior: Platform.OS === 'ios' ? 'padding' : 'height'
        style: flex: 1 (NOTHING else)
        └── ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle:
                flexGrow: 1
                paddingHorizontal
                justifyContent: 'space-between'
              ├── headerContainer
              │     alignItems: 'center'
              │     marginTop: large
              │     marginBottom: medium
              │
              ├── formContainer
              │     flex: 1
              │     justifyContent: 'center'
              │
              └── footerContainer
                    flexDirection: 'row'
                    justifyContent: 'center'
                    alignItems: 'center'
                    paddingBottom: xl (for safe area)
```

## Style Template

Use these exact style definitions as your starting point:

```ts
safeArea: {
  flex: 1,
  backgroundColor: Colors.background,
},
container: {
  flex: 1,
  // DO NOT add paddingHorizontal or justifyContent here
},
scrollContent: {
  flexGrow: 1,
  paddingHorizontal: Spacing.md,
  justifyContent: 'space-between',
  // ↑ padding and justifyContent live here, NOT on container
},
headerContainer: {
  alignItems: 'center',
  marginTop: Spacing.xxl,
  marginBottom: Spacing.xl,
},
formContainer: {
  flex: 1,
  justifyContent: 'center',
},
footerContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  paddingBottom: Spacing.xl,
},
```

## JSX Template

```tsx
<SafeAreaView style={styles.safeArea}>
  <KeyboardAvoidingView 
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={styles.container}
  >
    <ScrollView 
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header section — logo, title, subtitle */}
      <View style={styles.headerContainer}>
        {/* <Image />, <Text />, etc. */}
      </View>

      {/* Form section — inputs, buttons */}
      <View style={styles.formContainer}>
        {/* <CustomInput />, <CustomButton />, etc. */}
      </View>

      {/* Footer section — links, secondary actions */}
      <View style={styles.footerContainer}>
        {/* "Don't have an account? Sign up" links */}
      </View>
    </ScrollView>
  </KeyboardAvoidingView>
</SafeAreaView>
```

## Key Principles

1. **Don't track keyboard state manually.** No `Keyboard.addListener`, no `useEffect` for keyboard events, no conditional `paddingBottom`. The `ScrollView` naturally scrolls content into view when the keyboard covers it.

2. **Padding and justifyContent belong on contentContainerStyle.** Putting them on the outer container causes layout compression when `KeyboardAvoidingView` adds bottom padding on iOS. The `ScrollView`'s `contentContainerStyle` is the correct place — it keeps the layout structure intact and lets the scroll handle overflow.

3. **`flexGrow: 1` not `flex: 1`.** Inside a `ScrollView`, use `flexGrow` on `contentContainerStyle` so the content fills the available height when short, but can grow beyond it when needed (e.g., when keyboard reduces visible space).

4. **`keyboardShouldPersistTaps="handled"` is essential.** Without this, tapping a button inside the ScrollView while the keyboard is open dismisses the keyboard instead of triggering the button press.

5. **`SafeAreaView` as the outermost wrapper.** This ensures the layout respects device notches and home indicators on iOS. The `KeyboardAvoidingView` + `ScrollView` handles the keyboard inside this safe area.

## What NOT to do

Don't use this outdated or incorrect approach:
```tsx
// ❌ BAD: Padding and justifyContent on the outer container
<KeyboardAvoidingView style={{ flex: 1, paddingHorizontal: 16, justifyContent: 'space-between' }}>
```

```tsx
// ❌ BAD: Manual keyboard tracking
const [keyboardHeight, setKeyboardHeight] = useState(0);
// ... Keyboard.addListener, useEffect, conditional paddingBottom
```

```tsx
// ❌ BAD: No ScrollView — content gets compressed
<KeyboardAvoidingView style={{ flex: 1 }}>
  {/* everything squishes when keyboard opens */}
</KeyboardAvoidingView>
```
