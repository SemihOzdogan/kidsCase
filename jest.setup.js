jest.mock('@react-native-clipboard/clipboard', () => ({
  setString: jest.fn(),
  getString: jest.fn(() => Promise.resolve('')),
}));

jest.mock('@react-native-vector-icons/material-icons/static', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    MaterialIcons: ({ name, ...props }) =>
      React.createElement(Text, { ...props, accessibilityLabel: name }, name),
  };
});
