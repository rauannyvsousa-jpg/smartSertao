import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Layout from "./components/Layout";

import Home from "./pages/Home";
import Systems from "./pages/Systems";
import Plantings from "./pages/Plantings";
import Irrigation from "./pages/Irrigation";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

// =========================
// APP
// =========================

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* AUTH */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* APP */}

        <Route
          path="/"
          element={<Layout />}
        >

          <Route
            index
            element={<Home />}
          />

          <Route
            path="sistemas"
            element={<Systems />}
          />

          <Route
            path="plantios"
            element={<Plantings />}
          />

          <Route
            path="irrigacao"
            element={<Irrigation />}
          />

        </Route>

        {/* FALLBACK */}

        <Route
          path="*"
          element={<Navigate to="/" />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;