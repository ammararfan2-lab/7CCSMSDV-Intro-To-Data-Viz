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

## Data Sources

- ** London Crime Data:**  
  Borough-level crime statistics were obtained from the [Metropolitan Police Service](https://data.london.gov.uk/dataset/recorded_crime_summary), accessed through the [Greater London Authority's open data portal](https://data.london.gov.uk/). These datasets contain annual offence counts categorized by crime type and borough, covering the period from 2010 to 2022.

- **London Geospatial Data:**  
  Geographic boundary data for the 32 London boroughs was sourced from an open-access [GeoJSON repository](https://github.com/gitbush/london-boroughs/blob/master/static/data/boroughsGeo.json). The file was reprojected into the standard WGS84 coordinate system using [geojson.io](https://geojson.io/#map=2/0/20) to ensure compatibility with web-based geographic visualization tools.
  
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
