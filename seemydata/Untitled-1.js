/*
----------------------------------------
SHOW ME MY DATA APP — Project File Tree
----------------------------------------

Please create these files and folders exactly as listed, in the root of your project directory:

show-me-my-data-app/
│
├── components/
│   └── MetaDataDashboard.jsx
│
├── pages/
│   └── index.jsx
│
├── utils/
│   ├── parseMetadata.js
│   └── explainMeta.js
│
├── public/
│   └── (static assets – logo, icons, etc. Will be added as needed)
│
├── styles/
│   └── globals.css
│
├── README.md
└── package.json

-------------------------------------------
Below are the initial contents of key files:
-------------------------------------------

/show-me-my-data-app/utils/parseMetadata.js
-------------------------------------------
export function parseMetadata(fileContent) {
  // TODO: Implement real parsing. Below is mock data.
  return [
    { type: "Location History", value: "NYC, London, Tokyo", soldTo: ["Advertisers", "Insurance"] },
    { type: "Ad Interests", value: "Sports, Tech, Finance", soldTo: ["Retailers", "SaaS"] },
    { type: "Contacts", value: "names, emails", soldTo: ["Marketing Firms"] },
  ];
}

------------------------------------------------

/show-me-my-data-app/utils/explainMeta.js
------------------------------------------
export function explainMeta(item) {
  return `Your ${item.type} can be used by ${item.soldTo.join(", ")} to profile your interests or location patterns.`;
}

------------------------------------------------

/show-me-my-data-app/components/MetaDataDashboard.jsx
-----------------------------------------------------
import React from "react";
import { explainMeta } from "../utils/explainMeta";

export default function MetaDataDashboard({ metadata }) {
  return (
    <div>
      <h2>Your Metadata Summary</h2>
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Values</th>
            <th>Who Buys?</th>
            <th>Explanation</th>
          </tr>
        </thead>
        <tbody>
          {metadata.map((item, idx) => (
            <tr key={idx}>
              <td>{item.type}</td>
              <td>{item.value}</td>
              <td>{item.soldTo.join(", ")}</td>
              <td>{explainMeta(item)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p><i>Note: This is an MVP demo. For full features and live company-matching, upgrade to Pro!</i></p>
    </div>
  );
}

------------------------------------------------

/show-me-my-data-app/pages/index.jsx
------------------------------------
import React, { useState } from "react";
import MetaDataDashboard from "../components/MetaDataDashboard";
import { parseMetadata } from "../utils/parseMetadata";

export default function Home() {
  const [metadata, setMetadata] = useState([]);
  const [fileName, setFileName] = useState("");

  function handleFileUpload(e) {
    const file = e.target.files[0];
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target.result;
      const parsed = parseMetadata(content);
      setMetadata(parsed);
    };
    reader.readAsText(file);
  }

  return (
    <div style={{ margin: "2em", fontFamily: "sans-serif" }}>
      <h1>Show Me My Data</h1>
      <p>
        Upload your <b>data export file</b> (from Meta, Google, etc) and see what metadata is inside, and which companies might buy it.
      </p>
      <input type="file" accept=".json,.zip,.csv" onChange={handleFileUpload} />
      {fileName && <div><b>Loaded:</b> {fileName}</div>}
      {metadata.length > 0 && <MetaDataDashboard metadata={metadata} />}
    </div>
  );
}

------------------------------------------------

/show-me-my-data-app/styles/globals.css
---------------------------------------
/* (You can add your global styles here) */

------------------------------------------------

/show-me-my-data-app/README.md
------------------------------
# Show Me My Data

Upload your personal data export from Meta, Google, or Facebook. See the hidden metadata likely being brokered to companies. Built as a modern React/Next.js web app for easy use and private processing.

## Getting started

1. `npm install`
2. `npm run dev`
3. Visit http://localhost:3000

(More setup instructions to follow...)

------------------------------------------------

/show-me-my-data-app/package.json
---------------------------------
{
  "name": "show-me-my-data-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "next": "^13.4.0"
  }
}

------------------------------------------------
/show-me-my-data-app/public/
----------------------------
(add your logo, icons, etc. as desired)
/show-me-my-data-app/

------------------------------------------------

You can now copy-paste these files into the actual folders as shown,
and begin development. Continue by:

- Implementing real parsing in `utils/parseMetadata.js`
- Enhancing the UI
- Adding Pro features/payments if you wish

------------------------------------------------
*/






