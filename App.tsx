/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider } from "./adapters/controllers/AppContext";
import { GlobalFrame } from "./frameworks/ui/GlobalFrame";

export default function App() {
  return (
    <AppProvider>
      <GlobalFrame />
    </AppProvider>
  );
}

