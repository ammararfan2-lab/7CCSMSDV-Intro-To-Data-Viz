# London Crime Statistics by Borough and Year (2010–2022)

This repository contains the final project submission for the module **7CCSMSDV – Introduction to Data Visualization** at **King’s College London**. The project explores spatial and temporal patterns in crime across London’s boroughs through interactive visualizations developed using **D3.js**.

---

## Project Overview

The visualization addresses the proposed research question:

> **Q: Which London boroughs have experienced the most significant changes in specific types of crime between 2010 and 2023**

The tool integrates a choropleth map with a responsive doughnut chart, enabling both high-level spatial exploration and detailed subcategory-level insights. Users can track how different crime types evolve geographically and temporally.

---

## Features

- **Animated Choropleth Map**  
  Displays borough-level crime intensity using a fixed sequential gradeient blue colorscale for consistent visual comparison.

- **Year Slider + Playback Controls**  
  Explore temporal trends from 2010 to 2022 using a slider or autoplay animation mode.

- **Crime Type Filter**  
  Dropdown menu allows filtering by major crime categories (e.g., Theft, Violence, Drugs).

- **Interactive Tooltip**  
  Hovering over a borough reveals a tooltip with the total crime count for the selected year and crime type.

- **Doughnut Chart on Click**  
  Clicking a borough reveals a subcategory breakdown (e.g., burglary, robbery) for that borough and year.

---
## Demo

The Demo for this project can be found on this link: https://github.kcl.ac.uk/pages/k24101560/7CCSMSDV-Intro-To-Data-Viz/

## Project Structure

```bash
7CCSMSDV-Intro-To-Data-Viz/
│
├── assets/                                         # Raw and processed datasets
│   ├── MPS_Historical_Coordinates.csv              # Original  Dataset
│   ├── MPS_Historical_Long_With_Coordinates.csv    # Preprocessed Dataset
│   ├── london_boroughs.geojson                     # Original Borough File
│   └── london_boroughs_wgs84.geojson               # Processed the GeoJson Boroguh file through geojson.io
│
├── index.html                         # Main HTML structure
├── style.css                          # Styling and layout definitions
├── script.js                          # D3.js logic for choropleth and pie chart
├── README.md                          # Project documentation (this file)
└── LICENSE                            # Usage and licensing terms
```

---

## Data Sources

- **London Crime Data:**  
  Borough-level crime statistics were obtained from the [Metropolitan Police Service](https://data.london.gov.uk/dataset/recorded_crime_summary), accessed through the [Greater London Authority's open data portal](https://data.london.gov.uk/). These datasets contain annual offence counts categorized by crime type and borough, covering the period from 2010 to 2022.

- **London Geospatial Data:**  
  Geographic boundary data for the 32 London boroughs was sourced from an open-access [GeoJSON repository](https://github.com/gitbush/london-boroughs/blob/master/static/data/boroughsGeo.json). The file was reprojected into the standard WGS84 coordinate system using [geojson.io](https://geojson.io/#map=2/0/20) to ensure compatibility with web-based geographic visualization tools.
  
---
## Cloning Instructions

```bash
# Step 1: Clone the repository
git clone https://github.com/YourUsername/7CCSMSDV-Intro-To-Data-Viz.git

# Step 2: Navigate into the project folder
cd 7CCSMSDV-Intro-To-Data-Viz

# Step 3: Start a local development server
# Option A: Using Python 3
python3 -m http.server

# Option B: Using Node.js
# Install if needed:
# npm install -g http-server
# Then run:
http-server

# Step 4: Open the project in your browser
# Go to: http://localhost:8000
```
---

## Author

**Ammar Arfan**  
MSc Data Science  
King’s College London  
Module: *7CCSMSDV – Introduction to Data Visualization*  
Supervisor: Dr. Rita Borgo  
Email: [K24101560@kcl.ac.uk](mailto:K24101560@kcl.ac.uk)

---

## License

This project was developed for academic purposes as part of the MSc Data Science programme at **King’s College London**. All datasets used are publicly available and properly cited.

---
