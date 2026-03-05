import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Vcard from "./public_vcard/vcard.jsx";
import Cabinet from "./user_cabinet/cabinet.jsx";
import Constructor from "./vcard_constructor/constructor.jsx";
import Admcabinet from "./admin_cabinet/admcabinet.jsx";
import Authorization from "./auth/authorization.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/business-cards/public/:slug" element={<Vcard />} />
        <Route path="/cabinet" element={<Cabinet />} />
        <Route path="/constructor" element={<Constructor />} />
        <Route path="/constructor/:id" element={<Constructor />} />
        <Route path="/admin" element={<Admcabinet />} />
        <Route path="/authorization" element={<Authorization />} />
      </Routes>
    </Router>
  );
}

export default App;
