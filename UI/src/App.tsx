import { Provider } from 'react-redux';
import { store } from './store';
import CheckoutPage from './pages/CheckoutPage';

export default function App() {
  return (
    <Provider store={store}>
      <CheckoutPage />
    </Provider>
  );
}
