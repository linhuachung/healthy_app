import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ServicesProvider } from '../services/ServicesContext';
import { createServices } from './createServices';
import { Shell } from './Shell';

const services = createServices();

export default function App() {
  return (
    <SafeAreaProvider>
      <ServicesProvider services={services}>
        <Shell />
      </ServicesProvider>
    </SafeAreaProvider>
  );
}
