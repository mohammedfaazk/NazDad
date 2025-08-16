import { AppRegistry } from 'react-native';
import App from './App.functional';

// Register and run the app
AppRegistry.registerComponent('eAutoSpares', () => App);
AppRegistry.runApplication('eAutoSpares', {
  initialProps: {},
  rootTag: document.getElementById('root'),
});