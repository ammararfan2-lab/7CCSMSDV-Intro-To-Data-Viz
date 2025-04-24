// Setting the dimensions for the main SVG container
const width = 960;
const height = 700;

// Selecting the main SVG element where the map will be rendered
const mapsvg = d3.select("#mapSvg");

// Creating a geographic projection (Mercator is suitable for London)
const projection = d3.geoMercator();

// Creating a path generator using the projection
const path = d3.geoPath().projection(projection);

// Creating a blue sequential gradient color scale for the map using D3’s built-in sequential scale
const colorScale = d3.scaleSequential(d3.interpolateBlues);

// Selecting various HTML elements by their IDs for later use
const tooltip = d3.select("#tooltip");
const pieContainer = d3.select("#pieContainer");
const pieSvg = d3.select("#pieSvg");
const pieTitle = d3.select("#pieTitle");
let vizDesc;

// Declaring global variables to store the data
let geoData, crimeData;

// Storing the maximum crime count per crime type to normalize the color scale
const maxByCrimeType = new Map();

// Variable to control the animation interval for the year
let animationInterval = null;

// Track which borough is selected for pie chart view
let selectedBorough = null;

// Add a group to the SVG to shift the map downwards slightly for better map control/positioning
const mapGroup = mapsvg.append("g").attr("transform", "translate(0, 100)");

// Loading the GeoJSON map and the crime CSV data
Promise.all([
    d3.json("assets/london_boroughs_wgs84.geojson"),
    d3.csv("assets/MPS_Historical_Long_With_Coordinates.csv", d3.autoType)
]).then(([geo, data]) => {
    vizDesc = d3.select("#vizDescription"); // Loading this early to hide this when Pie chart pop-up as complete HTML is not rendered.
    geoData = geo;
    crimeData = data;

    // Projecting to the loaded GeoJSON features on the mapsvg
    projection.fitSize([width, height - 160], geoData);

    // Extracting the unique crime types and populating the dropdown in alphabetic order
    const crimeTypes = Array.from(new Set(crimeData.map(d => d.MajorText))).sort();
    const select = d3.select("#crimeTypeSelect");
    select.selectAll("option")
        .data(crimeTypes)
        .enter()
        .append("option")
        .text(d => d);


    // Calculating max count per crime type across all years and boroughs
    crimeTypes.forEach(type => {
        const subset = crimeData.filter(d => d.MajorText === type);
        const totals = d3.rollups(
            subset,
            v => d3.sum(v, d => d.CrimeCount),
            d => new Date(d.YearMonth).getFullYear(),
            d => d.BoroughName
        );
        const allCounts = totals.flatMap(yearGroup => yearGroup[1].map(b => b[1]));
        maxByCrimeType.set(type, d3.max(allCounts));
    });

    // Setting up year slider input event to update view when slider changes
    d3.select("#yearSlider").on("input", function() {
        d3.select("#yearLabel").text(this.value);  // Update year label
        updateView();  // Refresh the map or pie chart
    });

    // Updating view when dropdown changes
    select.on("change", updateView);

    // Setting up the play button (with play & pause logic) to animate through the years
    d3.select("#playBtn").on("click", function () {
        const btn = d3.select(this);
        if (animationInterval) {  // Pause Logic
            clearInterval(animationInterval);
            animationInterval = null;
            btn.text("▶ Play");
        } else { // Play Logic
            btn.text("⏸ Pause");
            animationInterval = setInterval(() => {
                let year = +d3.select("#yearSlider").property("value");
                year = (year < 2022) ? year + 1 : 2010; // Restart animation automatically when max year is reached
                d3.select("#yearSlider").property("value", year);
                d3.select("#yearLabel").text(year);
                updateView();
            }, 1000); // Updates year every second
        }
    });

    // Close the pie chart and return to the map
    d3.select("#closePie").on("click", () => {
        pieContainer.style("display", "none");
        mapsvg.style("display", "block");
        vizDesc.style("display", "block");
    });

    // Initial rendering of the map
    updateView();

    // Function to determine which view to show (map or pie)
    function updateView() {
        if (pieContainer.style("display") === "block" && selectedBorough) {
            drawPieChart(selectedBorough);
        } else {
            drawMap();
        }
    }

    // Function to draw the choropleth map for London's boroughs
    function drawMap() {
        const selectedCrime = select.property("value");
        const selectedYear = +d3.select("#yearSlider").property("value");

        // Filter the crime dataset to retain records for the selected year and crime type
        const filteredCrimes = crimeData.filter(d =>
            d.MajorText === selectedCrime &&
            new Date(d.YearMonth).getFullYear() === selectedYear
        );

        // Aggregating the total crime counts by borough name
        const crimeByBorough = d3.rollup(
            filteredCrimes,
            v => d3.sum(v, d => d.CrimeCount),
            d => d.BoroughName
        );

        // Setting color scale domain based on max for the current crime type
        const max = maxByCrimeType.get(selectedCrime) || 1;
        colorScale.domain([0, max]);

        // Binding GeoJSON features to SVG paths
        const boroughs = mapGroup.selectAll(".borough")
            .data(geoData.features, d => d.properties.name);

        // Entering + updating selection: add paths and set fill based on data
        boroughs.enter()
            .append("path")
            .attr("class", "borough")
            .merge(boroughs)
            .attr("d", path)  // // Generating the SVG path from GeoJSON
            .attr("fill", d => {
                const count = crimeByBorough.get(d.properties.name) || 0;
                return colorScale(count);
            })

            // On mouseover: temporarily change fill the borough with dark grey color and show tooltip
            .on("mouseover", function (event, d) {
                const borough = d.properties.name;
                const count = crimeByBorough.get(borough) || 0;

                d3.select(this)
                    .attr("original-fill", d3.select(this).attr("fill")) // storing current fill
                    .attr("fill", "#474545"); // filling with dark grey colour

                tooltip.style("display", "block") // Showing the tooltip
                    .html(`<strong>${borough}</strong><br/>Crimes: ${count}`);
            })

            // On mousemove: moves the tooltip with mouse
            .on("mousemove", function (event) {
                tooltip.style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 20) + "px");
            })

            // On mouseout: revert fill and hide tooltip
            .on("mouseout", function () {
                d3.select(this)
                    .attr("fill", d3.select(this).attr("original-fill")); // restore color

                tooltip.style("display", "none");
            })
            // On click, show pie chart
            .on("click", function(event, d) {
                selectedBorough = d.properties.name;
                drawPieChart(selectedBorough);
            });

        // Removes any paths that are no longer needed
        boroughs.exit().remove();

        // Drawing the legend below the map
        drawMapLegend();
    }

    // Function to draw the legend for the map's color gradient
    function drawMapLegend() {
        // Removing any previous legend instances if there are any
        mapsvg.selectAll(".legend").remove();

        // Setting the properties for this legend
        const legendWidth = 300;
        const legendHeight = 10;
        const margin = { top: 30, right: 20 };

        // Appending a group element for the legend
        const legendSvg = mapsvg.append("g")
            .attr("class", "legend")
            .attr("transform", `translate(${width - legendWidth - margin.right}, ${height - margin.top})`);

        // Creating a linear gradient definition for the color scale
        const defs = legendSvg.append("defs");
        const gradient = defs.append("linearGradient")
            .attr("id", "legendGradient");

        // Defining gradient color stops from 0% to 100%
        gradient.selectAll("stop")
            .data(d3.range(0, 1.01, 0.01))
            .enter()
            .append("stop")
            .attr("offset", d => `${d * 100}%`)
            .attr("stop-color", d => colorScale(d * colorScale.domain()[1]));

        // Drawing a rectangle color bar
        legendSvg.append("rect")
            .attr("width", legendWidth)
            .attr("height", legendHeight)
            .style("fill", "url(#legendGradient)");

        // Adding numeric axis below color bar
        const legendScale = d3.scaleLinear()
            .domain(colorScale.domain())
            .range([0, legendWidth]);

        // Formatting the axis to show number in compact representation like 5K and not 5000.
        const axis = d3.axisBottom(legendScale)
            .ticks(5)
            .tickFormat(d3.format("~s"));

        legendSvg.append("g")
            .attr("transform", `translate(0, ${legendHeight})`)
            .call(axis);
    }

    // Function to draw the pie chart for sub-crime types in a selected borough
    function drawPieChart(borough) {

        // Hiding the map, visDescription and showing the pie chart container
        mapsvg.style("display", "none");
        vizDesc.style("display", "none");
        pieContainer.style("display", "block");

        // Retrieving values for the year and main crime type
        const year = +d3.select("#yearSlider").property("value");
        const majorCrime = d3.select("#crimeTypeSelect").property("value");

        // Filtering sub crimes data for the selected borough, year, and major crime type
        const subCrimes = crimeData.filter(d =>
            new Date(d.YearMonth).getFullYear() === year &&
            d.MajorText === majorCrime &&
            d.BoroughName === borough
        );

        // Aggregating data and sorting minor crimes by count in descending order
        const data = d3.rollups(subCrimes, v => d3.sum(v, d => d.CrimeCount), d => d.MinorText)
            .map(([label, value]) => ({ label, value }))
            .sort((a, b) => d3.ascending(a.label, b.label));

        // Storing the total value for the crimes
        const total = d3.sum(data, d => d.value);


        // Setting the title for pie chart dynamically on the basis of borough, main crime type and year
        pieTitle.text(`${borough} – ${majorCrime} (${year})`);

        // Clearing any previous pie chart elements if there are any
        pieSvg.selectAll("*").remove();

        const width = +pieSvg.attr("width");
        const height = +pieSvg.attr("height")
        const radius = Math.min(width, height) / 2 - 80;

        // Creating a group for the pie chart arcs and shifting them slightly right
        const g = pieSvg.append("g")
            .attr("transform", `translate(${width / 2 + 130}, ${height / 2})`);

        // Choosing schemeTableau10 a color-blind friendly palette for the sub-crime types
        const color = d3.scaleOrdinal(d3.schemeTableau10);

        // Creating a D3 pie chart
        const pie = d3.pie()
            .value(d => d.value)
            .padAngle(0.01)  // Adding gap between slices for better visibility
            .sort(null);

        // This is used to construct a donut chart ( a hollow pie chart )
        const arc = d3.arc()
            .innerRadius(radius * 0.5)
            .outerRadius(radius);

        const outerArc = d3.arc()
            .innerRadius(radius * 1.05)
            .outerRadius(radius * 1.05);

        const pieData = pie(data);

        // Creating the slice groups for the pie chart
        const arcs = g.selectAll("g.arc")
            .data(pieData)
            .enter()
            .append("g")
            .attr("class", "arc");

        // Appending each pie slice with an animation effect on hover
        arcs.append("path")
            .attr("d", arc)
            .attr("fill", d => color(d.data.label))
            .attr("stroke", "#ffffff")          // ← initial stroke is white
            .attr("stroke-width", 1)
            .on("mouseover", function () {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("transform", "scale(1.10)")
                    .attr("stroke", "#090909")   // ← on hover, stroke becomes red
                    .attr("stroke-width", 2.5);
            })
            .on("mouseout", function () {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("transform", "scale(1)")
                    .attr("stroke", "#ffffff")   // ← reset stroke back to white
                    .attr("stroke-width", 1);
            });

        // Appending values as labels to each slice and adjusting for visibility
        arcs.append("text")
            .attr("font-size", "14px")
            .attr("text-anchor", "middle")
            .attr("transform", d => {
                const [x, y] = arc.centroid(d);
                const pct = d.data.value / total * 100;
                return pct >= 3 ? `translate(${x}, ${y})` : `translate(${outerArc.centroid(d)})`;
            })
            .text(d => d.data.value);

        // Add total crime counts with label in the center of donut chart
        g.append("text")
            .attr("text-anchor", "middle")
            .attr("font-size", "18px")
            .attr("font-weight", "bold")
            .attr("y", -10)
            .text("Total Crimes:");

        g.append("text")
            .attr("text-anchor", "middle")
            .attr("font-size", "20px")
            .attr("font-weight", "bold")
            .attr("dy", "0.80em")
            .text(total);

        // Drawing the pie chart legend to the right
        drawPieLegend(data, color);
    }

    // Function to display the legend for the pie chart using sub-crime labels and colors
    function drawPieLegend(data, color) {

        // Binding pie data to legend items and managing enter/update/exit selections
        const legend = pieSvg.selectAll(".pieLegendItem")
            .data(data)
            .join(
                enter => {
                    const g = enter.append("g").attr("class", "pieLegendItem");
                    g.append("rect");
                    g.append("text");
                    return g;
                },
                update => update,
                exit => exit.remove()
            );

        // Set starting coordinates for positioning legend items accurately, relative to the pie chart
        const startX = 700;
        const startY = 200;

        // Stacking legend items vertically with equal spacing
        legend.attr("transform", (d, i) => `translate(${startX}, ${startY + i * 22})`);

        // Setting attributes for the color box
        legend.select("rect")
            .attr("width", 12)
            .attr("height", 12)
            .attr("fill", d => color(d.label));

        // Set attributes and truncate long text labels if necessary
        legend.select("text")
            .attr("x", 18)
            .attr("y", 10)
            .attr("font-size", "12px")
            .text(d => d.label.length > 60 ? d.label.slice(0, 60) + "…" : d.label);
    }
});

/*
REFERENCES
This project was built using custom D3.js logic, utilizing official documentation: https://d3js.org/getting-started along with reliable publicly available tutorials.
Code has been written to meet the requirements of academic coursework.

	1.	D3 Data Binding and Update Pattern
	    •	D3 Selection.join() Documentation: https://github.com/d3/d3-selection#selection_join
	    •	D3 General Update Pattern Tutorial: https://d3indepth.com/enterexit/
	2.	GeoJSON Map Rendering and Projections
	    •	D3 GeoPath and Projections: https://github.com/d3/d3-geo#d3-geo
	    •	Making maps with D3: https://www.d3indepth.com/geographic/
	    •	Choropleth Maps in D3 Tutorial: https://d3-graph-gallery.com/choropleth ￼
	3.	Color Scales and Sequential Mapping
	    •	D3 Sequential Color Scales (e.g., interpolateBlues): https://github.com/d3/d3-scale#sequential-scales
	    •	List of Color Interpolator: https://github.com/d3/d3-scale-chromatic
	4.	Donut and Pie Chart Implementation
	    •	D3 Pie and Arc Generator Documentation: https://github.com/d3/d3-shape#pies
	    •	D3 Pie Chart Tutorial: https://d3-graph-gallery.com/graph/donut_basic.html
	5.	Choropleth Map Legend with SVG Gradient
	    •	Gradient Legend Example: https://d3-graph-gallery.com/graph/custom_legend.html
	    •	Choropleth Map Examples: https://d3-graph-gallery.com/choropleth
	    •   Basic Choropleth map Examples: https://d3-graph-gallery.com/graph/choropleth_basic.html
	    •   Interactive Choropleth Map: https://observablehq.com/@markolalovic/interactive-choropleth-map
	6.	Tooltip and Mouse Interactions
	    •	D3 Mouse Events: https://github.com/d3/d3-selection#handling-events
	    •	D3 Tooltip Tutorial: https://d3-graph-gallery.com/graph/interactivity_tooltip.html
	7.	Accessible Color Palettes (Colorblind-Friendly)
	    •	D3 Scale Chromatic (e.g., schemeTableau10): https://github.com/d3/d3-scale-chromatic#schemeTableau10
	    •	ColorBrewer 2.0: https://colorbrewer2.org/
	8.	Accessible Public Dataset and London Borough GeoJson:
	    • MPS Borough Dataset Historical: https://data.london.gov.uk/dataset/recorded_crime_summary
	    • London Borough Data: https://github.com/gitbush/london-boroughs/blob/master/static/data/boroughsGeo.json
	    • Geojson Encoder: https://geojson.io/#map=2/0/20
*/
