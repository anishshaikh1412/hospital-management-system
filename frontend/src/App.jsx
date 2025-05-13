import './App.css';

import { Toaster } from 'react-hot-toast';

import Layout from './layout/Layout';

function App() {
   return (
    <>
      <Layout />
      <Toaster position="top-right" toastOptions={{ duration: 2000 }} reverseOrder={false} />
    </>
  );
}


export default App;