import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import GenerateKeys from './pages/GenerateKeys';
import SenderWizard from './pages/SenderWizard';
import ReceiverWizard from './pages/ReceiverWizard';
import KeyExchangeDemo from './pages/KeyExchangeDemo';
import About from './pages/About';
import { SecureWorkflowProvider } from './context/SecureWorkflowContext';

function App() {
  return (
    <SecureWorkflowProvider>
      <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/generate-keys" element={<GenerateKeys />} />
          <Route path="/send" element={<SenderWizard />} />
          <Route path="/receive" element={<ReceiverWizard />} />
          <Route path="/key-exchange-demo" element={<KeyExchangeDemo />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </Layout>
    </Router>
    </SecureWorkflowProvider>
  );
}

export default App;
