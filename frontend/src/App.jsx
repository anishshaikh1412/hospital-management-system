import './App.css';
import Layout from './layout/Layout';
import { Toaster } from 'react-hot-toast';

function App() {
   return (
    <>
      <Layout />
      <Toaster position="top-right" toastOptions={{ duration: 2000 }} reverseOrder={false} />
    </>
  );
}


export default App;