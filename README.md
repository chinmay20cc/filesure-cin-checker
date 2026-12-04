FileSure - CIN & LLPIN Checker

FileSure is a lightweight, responsive web application designed to validate and decode Indian Corporate Identification Numbers (CIN) and Limited Liability Partnership Identification Numbers (LLPIN).

It helps users identify formatting errors, understand identification number structures and decode available registration details through a simple interface.

Features

* CIN Validation: Checks the structure of 21-character Corporate Identification Numbers.
* LLPIN Validation: Checks the standard LLPIN format.
* CIN Decoder: Identifies listing status, industry code, state, incorporation year and company type.
* Error Detection: Displays meaningful error messages for incorrectly formatted identification numbers.
* Bulk Validation: Processes multiple CIN and LLPIN entries simultaneously.
* Duplicate Detection: Identifies repeated identification numbers.
* Result Filtering: Filter results by valid and invalid formats.
* Responsive Design: Supports desktop, tablet and mobile screens.
* Sample Inputs: Provides sample identification numbers for quick testing.

Technologies Used

Technology	Purpose
HTML5	Application structure
CSS3	Styling and responsive layout
JavaScript (ES6)	Application functionality and validation
Git	Version control
GitHub	Source code repository
Vercel	Application deployment

Understanding the CIN Structure

A Corporate Identification Number consists of 21 characters divided into six segments.

Segment	Length	Description
Listing Status	1	Listed (L) or Unlisted (U)
Industry Code	5	Industry classification code
State Code	2	State or Union Territory code
Incorporation Year	4	Year of incorporation
Company Type	3	Company category
Registration Number	6	Registration sequence

Example CIN

L17110MH1973PLC019786

Segment	Value
Listing Status	L
Industry Code	17110
State Code	MH
Incorporation Year	1973
Company Type	PLC
Registration Number	019786

Project Structure

filesure-cin-checker/
│
├── index.html       # Application structure
├── style.css        # Styling and responsive design
├── app.js           # User interface and application logic
├── validator.js     # CIN and LLPIN validation logic
├── test.py          # Testing script
└── README.md        # Project documentation

Getting Started

Prerequisites

* Python 3
* A modern web browser
* Git (for cloning the repository)

Installation

1. Clone the repository:

git clone https://github.com/chinmay20cc/filesure-cin-checker.git

2. Navigate to the project directory:

cd filesure-cin-checker

3. Start a local development server:

python3 -m http.server 8000

4. Open the following address in your browser:

http://localhost:8000

The application will now run locally.

Validation Limitations

FileSure performs format validation and decodes information contained in identification numbers.

It does not connect to the Ministry of Corporate Affairs (MCA) database and cannot confirm whether a company or LLP legally exists, is active, or is currently registered.

A format-valid result does not guarantee official registration.

For authoritative company information, users should consult the Ministry of Corporate Affairs.


FileSure - Making CIN and LLPIN format validation simpler.
## Live Demo

Visit the live application:

https://filesure-cin-checker-smoky.vercel.app