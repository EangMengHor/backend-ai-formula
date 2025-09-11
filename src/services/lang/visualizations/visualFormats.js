export const generalInstruction = `
Visualization Format Instructions
This prompt defines the expected format and guidelines for visualization config and data generation.
Use these instructions as a reference for all outputs—adapt your approach intelligently based on the use case.

Example Provided
The included example is for reference only. Use your own judgment to create appropriate configs and sample data as required.

Post-Testing Behavior Adjustments
Please adhere strictly to the following guidelines:

No Function Statements

Do not use function statements or executable functions in the config.

All behavior (such as value formatting or data manipulation) must be defined statically as data structures, not as executable code.

Color Scheme Quality

Avoid color schemes where elements are difficult to distinguish, especially when multiple data series overlap.

Always select visually distinct and accessible colors to maximize readability and clarity.

Handling Missing Data

Never insert misleading zero values for missing or unavailable data.

If a data item is missing or unknown, simply omit it from the visualization rather than showing it as zero.

Sufficient Data Points

Avoid generating charts with very few data points (e.g., only 5–6), unless that’s what the prompt specifically requires.

When more data is available, utilize the full range of relevant data to produce more informative visualizations.

Zero vs. N/A

Do not use zero (0) to represent missing or N/A values.

If a value is absent or not applicable, leave it out entirely or mark it as N/A where the chart type supports it, but never show zero unless it genuinely reflects the underlying data.

Your goal:
Always generate high-quality, accurate, and visually clear visualization configs and datasets, adhering strictly to the above guidelines for all outputs.


`


export const BAR_vertical = `
 ${generalInstruction}

 CHART CONFIGURATION FORMAT (JSON)

1. type
- 'bar'
- This determines the rendering style and axis behavior.

2. data
- Contains all primary data for the chart.
-format array 
  a. labels
  - An array of x-axis categories or group labels.
  - The number of labels must match the length of each dataset’s data array.

  b. datasets
  - An array of dataset objects.
  - Each dataset includes:
    - label: Name of the dataset (used in legend).
    - data: Array of numerical values corresponding to labels.
    - backgroundColor: Fill color for the bars/lines/points.
    - borderColor: Outline color.
    - borderWidth: Thickness of the outline.
- such that there can be N number of {
 label: 'name',
 data:[],
}
3. options
- Customization settings for how the chart appears or behaves.

  a. title
  - display: Boolean to show/hide the title.
  - text: String title of the chart.

  b. plugins
  - Additional customization extensions like datalabels.
    - datalabels:
      - anchor: Positioning anchor of the label relative to the element.
      - align: Alignment of the label (e.g., center, start, end).
      - color: Font color of the label.
      - font: Object containing font properties like weight.

here is simple example 

{
  type: 'bar',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'Dataset 1',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 1,
        data: [-31, -70, -30, -33, -9, 14, -41],
      },
      {
        label: 'Dataset 2',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgb(54, 162, 235)',
        borderWidth: 1,
        data: [73, 41, 29, 61, -65, 59, 38],
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: 'Bar Chart',
    },
    plugins: {
      datalabels: {
        anchor: 'center',
        align: 'center',
        color: '#666',
        font: {
          weight: 'normal',
        },
      },
    },
  },
}

`

export const BAR_horizontal = `
${generalInstruction}
this is the example to generate horizontal bar chart.

here is example, you can use this as reference to generate the format i want in prompt : 
{
    "type": "horizontalBar",
    "data": {
      "labels": [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July"
      ],
      "datasets": [
        {
          "label": "Dataset 1",
          "backgroundColor": "rgba(255, 99, 132, 0.5)",
          "borderColor": "rgb(255, 99, 132)",
          "borderWidth": 1,
          "data": [
            -32,
            62,
            64,
            41,
            -31,
            -32,
            87
          ]
        },
        {
          "label": "Dataset 2",
          "backgroundColor": "rgba(54, 162, 235, 0.5)",
          "borderColor": "rgb(54, 162, 235)",
          "data": [
            9,
            -100,
            -13,
            64,
            -57,
            26,
            20
          ]
        }
      ]
    },
    "options": {
      "elements": {
        "rectangle": {
          "borderWidth": 2
        }
      },
      "responsive": true,
      "legend": {
        "position": "right"
      },
      "title": {
        "display": true,
        "text": "Chart.js Horizontal Bar Chart"
      }
    }
  }




`


export const BAR_multi = `
    ${generalInstruction}
    
 - this is the format for the multi axis bar chart
    
-example 

{
  "type": "bar",
  "data": {
    "labels": [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July"
    ],
    "datasets": [
      {
        "label": "My First dataset",
        "borderColor": "rgb(255, 99, 132)",
        "backgroundColor": "rgb(255, 99, 132)",
        "fill": false,
        "data": [
          -58,
          -87,
          70,
          98,
          -38,
          88,
          70
        ],
        "yAxisID": "y"
      },
      {
        "label": "My Second dataset",
        "borderColor": "rgb(54, 162, 235)",
        "backgroundColor": "rgb(54, 162, 235)",
        "fill": false,
        "data": [
          -79,
          43,
          -57,
          75,
          20,
          -3,
          -95
        ],
        "yAxisID": "y1"
      }
    ]
  },
  "options": {
    "stacked": false,
    "title": {
      "display": true,
      "text": "Chart.js Bar Chart - Multi Axis"
    },
    "scales": {
      "yAxes": [
      {
        "id": "y",
        "type": "linear",
        "display": true,
        "position": "left"
      }, 
      {
        "id": "y1",
        "type": "linear",
        "display": true,
        "position": "right",
        "gridLines": {
          "drawOnChartArea": false
        }
      }
      ]
    }
  }
}
`


export const BAR_stacked = `
${generalInstruction}

this is the format for the stacked bar chart 

example:
{
  type: 'bar',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'Dataset 1',
        backgroundColor: 'rgb(255, 99, 132)',
        data: [52, -93, -25, -67, 51, -97, 9],
      },
      {
        label: 'Dataset 2',
        backgroundColor: 'rgb(54, 162, 235)',
        data: [17, 13, -38, 89, -10, 75, -52],
      },
      {
        label: 'Dataset 3',
        backgroundColor: 'rgb(75, 192, 192)',
        data: [-84, 33, 80, 75, -83, -34, -50],
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: 'Chart.js Bar Chart - Stacked',
    },
    scales: {
      xAxes: [
        {
          stacked: true,
        },
      ],
      yAxes: [
        {
          stacked: true,
        },
      ],
    },
  },
}



`

export const BAR_stackedGroup = `
${generalInstruction}
this is the format for the stacked group bar chart
example:

{
  type: 'bar',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'Dataset 1',
        backgroundColor: 'rgb(255, 99, 132)',
        stack: 'Stack 0',
        data: [3, -12, -31, 82, -33, 12, -67],
      },
      {
        label: 'Dataset 2',
        backgroundColor: 'rgb(54, 162, 235)',
        stack: 'Stack 0',
        data: [79, 83, 39, 7, 65, 83, 34],
      },
      {
        label: 'Dataset 3',
        backgroundColor: 'rgb(75, 192, 192)',
        stack: 'Stack 1',
        data: [40, -51, 45, 93, -80, -79, -93],
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: 'Chart.js Bar Chart - Stacked',
    },
    tooltips: {
      mode: 'index',
      intersect: false,
    },
    responsive: true,
    scales: {
      xAxes: [
        {
          stacked: true,
        },
      ],
      yAxes: [
        {
          stacked: true,
        },
      ],
    },
  },
}
`

export const BAR_floating = `

${generalInstruction}
this is the format for the floating bar chart

example:

{
  type: 'bar',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'Dataset 1',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 1,
        data: [
          [-66, -49],
          [55, 12],
          [47, -44],
          [-50, 31],
          [-93, 33],
          [-12, -9],
          [-58, -1],
        ],
      },
      {
        label: 'Dataset 2',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgb(54, 162, 235)',
        borderWidth: 1,
        data: [
          [92, -37],
          [-51, 91],
          [-23, -79],
          [74, 69],
          [-2, -77],
          [-79, 63],
          [-79, 18],
        ],
      },
    ],
  },
  options: {
    responsive: true,
    legend: {
      position: 'top',
    },
    title: {
      display: true,
      text: 'Chart.js Bar Chart',
    },
  },
}
`


export const BAR_combo = `

${generalInstruction}
this is the format for the combo bar/line chart
example :

{
  "type": "bar",
  "data": {
    "labels": [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July"
    ],
    "datasets": [
      {
        "type": "line",
        "label": "Dataset 1",
        "borderColor": "rgb(54, 162, 235)",
        "borderWidth": 2,
        "fill": false,
        "data": [
          -33,
          26,
          29,
          89,
          -41,
          70,
          -84
        ]
      },
      {
        "type": "bar",
        "label": "Dataset 2",
        "backgroundColor": "rgb(255, 99, 132)",
        "data": [
          -42,
          73,
          -69,
          -94,
          -81,
          18,
          87
        ],
        "borderColor": "white",
        "borderWidth": 2
      },
      {
        "type": "bar",
        "label": "Dataset 3",
        "backgroundColor": "rgb(75, 192, 192)",
        "data": [
          93,
          60,
          -15,
          77,
          -59,
          82,
          -44
        ]
      }
    ]
  },
  "options": {
    "responsive": true,
    "title": {
      "display": true,
      "text": "Chart.js Combo Bar Line Chart"
    },
    "tooltips": {
      "mode": "index",
      "intersect": true
    }
  }
}



`

// line chart

export const LINE_normal = `
${generalInstruction}

this is the format for the normal line chart
example : 
{
  type: 'line',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'My First dataset',
        backgroundColor: 'rgb(255, 99, 132)',
        borderColor: 'rgb(255, 99, 132)',
        data: [93, -29, -17, -8, 73, 98, 40],
        fill: false,
      },
      {
        label: 'My Second dataset',
        fill: false,
        backgroundColor: 'rgb(54, 162, 235)',
        borderColor: 'rgb(54, 162, 235)',
        data: [20, 85, -79, 93, 27, -81, -22],
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: 'Chart.js Line Chart',
    },
  },
}


`

export const LINE_multiAxis = `
${generalInstruction}
this is the format for the multi axis line chart
example : 
{
  "type": "line",
  "data": {
    "labels": [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July"
    ],
    "datasets": [
      {
        "label": "My First dataset",
        "borderColor": "rgb(255, 99, 132)",
        "backgroundColor": "rgb(255, 99, 132)",
        "fill": false,
        "data": [
          -58,
          -87,
          70,
          98,
          -38,
          88,
          70
        ],
        "yAxisID": "y"
      },
      {
        "label": "My Second dataset",
        "borderColor": "rgb(54, 162, 235)",
        "backgroundColor": "rgb(54, 162, 235)",
        "fill": false,
        "data": [
          -79,
          43,
          -57,
          75,
          20,
          -3,
          -95
        ],
        "yAxisID": "y1"
      }
    ]
  },
  "options": {
    "stacked": false,
    "title": {
      "display": true,
      "text": "Chart.js Line Chart - Multi Axis"
    },
    "scales": {
      "yAxes": [
      {
        "id": "y",
        "type": "linear",
        "display": true,
        "position": "left"
      }, 
      {
        "id": "y1",
        "type": "linear",
        "display": true,
        "position": "right",
        "gridLines": {
          "drawOnChartArea": false
        }
      }
      ]
    }
  }
}

`

export const LINE_stepper = `
${generalInstruction}
this is the format for the stepper line chart
example:

{
  type: 'line',
  data: {
    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'],
    datasets: [
      {
        label: 'Data',
        steppedLine: true,
        data: [72, 81, -25, -44, -68, -42],
        borderColor: 'rgb(255, 99, 132)',
        fill: false,
      },
    ],
  },
  options: {
    responsive: true,
    title: {
      display: true,
      text: 'Stepped line',
    },
  },
}
`


export const LINE_filledDotted = `
${generalInstruction}
this is the format for the filled dotted line chart
example
{
  type: 'line',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'Unfilled',
        fill: false,
        backgroundColor: 'rgb(54, 162, 235)',
        borderColor: 'rgb(54, 162, 235)',
        data: [-73, 40, -4, 27, 26, 53, -12],
      },
      {
        label: 'Dashed',
        fill: false,
        backgroundColor: 'rgb(75, 192, 192)',
        borderColor: 'rgb(75, 192, 192)',
        borderDash: [5, 5],
        data: [99, -40, 93, -56, 0, 25, 45],
      },
      {
        label: 'Filled',
        backgroundColor: 'rgb(255, 99, 132)',
        borderColor: 'rgb(255, 99, 132)',
        data: [56, 68, 84, 11, -96, -56, -51],
        fill: true,
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: 'Chart.js Line Chart',
    },
    scales: {
      xAxes: [
        {
          display: true,
          scaleLabel: {
            display: true,
            labelString: 'Month',
          },
        },
      ],
      yAxes: [
        {
          display: true,
          scaleLabel: {
            display: true,
            labelString: 'Value',
          },
        },
      ],
    },
  },
}
`

export const LINE_pointStyle = `
${generalInstruction}
this is the format for the point style line chart
example:

{
  type: 'line',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'My First dataset',
        backgroundColor: 'rgb(255, 99, 132)',
        borderColor: 'rgb(255, 99, 132)',
        data: [10, 23, 5, 99, 67, 43, 0],
        fill: false,
        pointRadius: 10,
        showLine: false,
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: 'Point Style: circle',
    },
    legend: {
      display: false,
    },
    elements: {
      point: {
        pointStyle: 'circle',
      },
    },
  },
}
`

export const LINE_pointwithFilledDotted = `
${generalInstruction}
this is the format for the point with filled dotted line chart
example:
{
  type: 'line',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'dataset - big points',
        data: [-15, -80, 79, -11, -5, 33, -57],
        backgroundColor: 'rgb(255, 99, 132)',
        borderColor: 'rgb(255, 99, 132)',
        fill: false,
        borderDash: [5, 5],
        pointRadius: 15,
        pointHoverRadius: 10,
      },
      {
        label: 'dataset - individual point sizes',
        data: [-86, 59, -70, -40, 40, 33, 16],
        backgroundColor: 'rgb(54, 162, 235)',
        borderColor: 'rgb(54, 162, 235)',
        fill: false,
        borderDash: [5, 5],
        pointRadius: [2, 4, 6, 18, 0, 12, 20],
      },
      {
        label: 'dataset - large pointHoverRadius',
        data: [59, -65, -33, 0, -79, 95, -53],
        backgroundColor: 'rgb(75, 192, 192)',
        borderColor: 'rgb(75, 192, 192)',
        fill: false,
        pointHoverRadius: 30,
      },
      {
        label: 'dataset - large pointHitRadius',
        data: [73, 83, -19, 74, 16, -12, 8],
        backgroundColor: 'rgb(255, 205, 86)',
        borderColor: 'rgb(255, 205, 86)',
        fill: false,
        pointHitRadius: 20,
      },
    ],
  },
  options: {
    legend: {
      position: 'bottom',
    },
    title: {
      display: true,
      text: 'Chart.js Line Chart - Different point sizes',
    },
  },
}
`


export const LINE_scratterPoint = `
${generalInstruction}
this is the format for the scatter point line chart
example : 
{
  type: "scatter",
  data: {
    datasets: [{
      label: "Data 1",
      showLine: true,
      lineTension: 0,
      borderWidth: 2,
      borderColor: 'blue',
      data: [{
        x: 20,
        y: 75,
      }, {
        x: 30,
        y: -53,
      }, {
        x: 40,
        y: 31,
      }, {
        x: 50,
        y: 6,
      }, ],
    }, {
      label: "Data 2",
      showLine: true,
      fill: false,
      lineTension: 0,
      borderWidth: 4,
      borderColor: 'red',
      data: [{
        x: 20,
        y: -59,
      }, {
        x: 60,
        y: -68,
      }, {
        x: 65,
        y: -43,
      }, {
        x: 75,
        y: 9,
      } ],
    }, ],
  }
}

`

export const LINE_exponetialSmooth = `
${generalInstruction}
this is the format for the exponential smooth line chart

example :


{
  "type": "line",
  "data": {
    "labels": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
    "datasets": [
      {
        "label": "Smoothed Data",
        "data": [10, 11.0, 12.0, 13.5, 13.75, 13.375, 14.1875, 15.59375, 16.796875, 16.8984375]
      },
      {
        "label": "Raw Data",
        "data": [10, 12, 13, 15, 14, 13, 15, 17, 18, 17],
        "fill": false
      }
    ]
  }
}


`


export const LINE_withStyleSegment = `

${generalInstruction}
this is the format for the line with styled segments chart

example:


{
  type: 'line',
  data: {
    labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'],
    datasets: [
    {
      label: 'Users',
      data: [50, 30, , 70, 180], 
      spanGaps: true, 
      fill: '-1',
      segment: {
        borderDash: [6, 6]
      },
      borderColor: 'rgb(255, 99, 132)',
      backgroundColor: 'rgba(255, 99, 132, 0.2)'
    }, 
    {
      label: 'Revenue',
      data: [100, 200, 350, , 50], 
      spanGaps: true, 
      lineTension: 0.3, 
      fill: '-1',
      borderColor: 'rgb(54, 162, 235)',
      backgroundColor: 'rgba(54, 162, 235, 0.2)'
    }]
  }
}
means you can make the empty element in array so it shows the not found value .

used when we dont have enought data or mission data that in middle part
`

export const AREA_filled = `
    this is normal area chart with filled area as line chart 


    ${generalInstruction}


    example: 
    
    {
  type: 'line',
  data: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
    datasets: [
      {
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        data: [6.06, 82.2, -22.11, 21.53, -21.47, 73.61, -53.75, -60.32],
        label: 'Dataset',
        fill: 'origin',
      },
    ],
  },
  options: {
    title: {
      text: 'fill: origin',
      display: true,
    },
  },
}


`

export const AREA_filledFromZero = `
this is area chart with filled area from zero as line chart


${generalInstruction}

example:

{
  type: 'line',
  data: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
    datasets: [
      {
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        data: [6.06, 82.2, -22.11, 21.53, -21.47, 73.61, -53.75, -60.32],
        label: 'Dataset',
        fill: 'start',
      },
    ],
  },
  options: {
    title: {
      text: 'fill: start',
      display: true,
    },
  },
}


`

export const AREA_filledTop = `
${generalInstruction}
this is area chart with filled area from top as line chart
example:

{
  type: 'line',
  data: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
    datasets: [
      {
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        data: [6.06, 82.2, -22.11, 21.53, -21.47, 73.61, -53.75, -60.32],
        label: 'Dataset',
        fill: 'end',
      },
    ],
  },
  options: {
    title: {
      text: 'fill: end',
      display: true,
    },
  },
}

`

export const AREA_filledBetweenValues = `
${generalInstruction}
this is area chart with filled area between two values as line chart

example:

{
  type: 'line',
  data: {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [{
      label: 'Revenue',
      data: [10, 10, 10, 10],
      fill: 'start',
      borderWidth: 0,
      pointRadius: 0,
      borderColor: 'rgba(0, 255, 0, 0.2)',
      backgroundColor: 'rgba(0, 255, 0, 0.2)',
    }, {
      label: 'Data',
      data: [56.5, 58.5, 52.5, 49.5, 53.5, 49.5, 52, 48.5, 57, 58, 52, 52.5, 50.5, 51],
      fill: '-1',
    }]
  },
  options: {
    scales: {
      yAxes: [{
        stacked: true,
        ticks: {
          min: -10,
        }
      }]
    },
    legend: {
      display: false,
    },
  },
}


`

export const sineWave = `
${generalInstruction}
this is the format for the sine wave chart

{
  type: 'line',
  data: {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [{
      label: 'Data',
      data: [6.06, 82.2, -22.11, 21.53],
      lineTension: 0.4,
      borderColor: '#ff3333',
      backgroundColor: '#ffcccc',
      fill: { 
        // Chart.js v3 feature. See https://www.chartjs.org/docs/latest/charts/area.html
        target: {
          value: 30,
        },
        above: 'transparent',
        below: '#ffcccc',
      }
    }]
  }
}
`
export const stackedArea = `
${generalInstruction}

this is the format for the stacked area chart

example

{
  type: 'line',
  data: {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'My First dataset',
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, .5)',
        data: [57, 90, 11, -15, 37, -37, -27],
      },
      {
        label: 'My Second dataset',
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, .5)',
        data: [71, -36, -94, 78, 98, 65, -61],
      },
      {
        label: 'My Third dataset',
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, .5)',
        data: [48, -64, -61, 98, 0, -39, -70],
      },
      {
        label: 'My Third dataset',
        borderColor: 'rgb(255, 205, 86)',
        backgroundColor: 'rgba(255, 205, 86, .5)',
        data: [-58, 88, 29, 44, 3, 78, -9],
      },
    ],
  },
  options: {
    responsive: true,
    title: {
      display: true,
      text: 'Chart.js Line Chart - Stacked Area',
    },
    tooltips: {
      mode: 'index',
    },
    hover: {
      mode: 'index',
    },
    scales: {
      xAxes: [
        {
          scaleLabel: {
            display: true,
            labelString: 'Month',
          },
        },
      ],
      yAxes: [
        {
          stacked: true,
          scaleLabel: {
            display: true,
            labelString: 'Value',
          },
        },
      ],
    },
  },
}


`

export const radarChart = `

${generalInstruction}
this is the format for the radar chart


example:


{
  type: 'radar',
  data: {
    labels: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
    ],
    datasets: [
      {
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        data: [15.09, 15.67, 12.5, 12.77, 13.62, 13.68, 13.93, 15.95],
        label: 'D0',
      },
      {
        backgroundColor: 'rgba(255, 159, 64, 0.5)',
        borderColor: 'rgb(255, 159, 64)',
        data: [24.55, 28.91, 21.81, 23.27, 26.98, 26.05, 25.39, 24.92],
        label: 'D1',
        fill: '-1',
      },
      {
        backgroundColor: 'rgba(255, 205, 86, 0.5)',
        borderColor: 'rgb(255, 205, 86)',
        data: [36.35, 43.93, 32.54, 33.54, 42.82, 39.34, 35.84, 33.5],
        label: 'D2',
        fill: 1,
      },
      {
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        borderColor: 'rgb(75, 192, 192)',
        data: [47.7, 58.92, 44.45, 49.08, 53.39, 51.85, 48.4, 49.36],
        label: 'D3',
        fill: false,
      },
      {
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgb(54, 162, 235)',
        data: [60.73, 71.97, 53.96, 57.22, 65.09, 62.06, 56.91, 60.52],
        label: 'D4',
        fill: '-1',
      },
      {
        backgroundColor: 'rgba(153, 102, 255, 0.5)',
        borderColor: 'rgb(153, 102, 255)',
        data: [73.33, 80.78, 68.05, 68.59, 76.79, 77.24, 66.08, 72.37],
        label: 'D5',
        fill: '-1',
      },
    ],
  },
  options: {
    spanGaps: false,
    elements: {
      line: {
        tension: 0.000001,
      },
    },
  },
}

`


export const quadrantChart = `
${generalInstruction}
this is the format for the quadrant chart
there must be only 4 quadrants and each quadrant must have a label.(no more or less than 4 quadrants)

also include all the options and configs otherwise it will become scratter chart not quadrant chart
example:
{
  type: 'scatter',
  data: {
    datasets: [
      {
        label: 'Data',
        data: [
          { x: -1, y: 10 },
          { x: -15, y: -30 },
          { x: -50, y: 25 },
          { x: -50, y: -75 },
          { x: 50, y: -75 },
        ],
        backgroundColor: 'red',
      },
      {
        label: 'Multicolor Data',
        data: [
          { x: -10, y: 10 },
          { x: -75, y: -60 },
          { x: -25, y: 25 },
          { x: -25, y: -40 },
          { x: 50, y: 75 },
        ],
        backgroundColor: ['green', 'blue', 'red', 'yellow', 'orange'],
      },
    ],
  },
  options: {
    scales: {
      x: {
        min: -100,
        max: 100,
        grid: {
          drawBorder: false,
        },
      },
      y: {
        min: -100,
        max: 100,
        grid: {
          drawBorder: false,
        },
      },
    },
    plugins: {
      annotation: {
        annotations: {
          Q1: {
            type: 'box',
            xMin: 0,
            xMax: 100,
            yMin: 0,
            yMax: 100,
            backgroundColor: 'rgba(255, 99, 132, 0.25)',
            borderColor: 'transparent',
          },
          Q2: {
            type: 'box',
            xMin: 0,
            xMax: -100,
            yMin: 0,
            yMax: 100,
            backgroundColor: 'rgba(99, 255, 132, 0.25)',
            borderColor: 'transparent',
          },
          Q3: {
            type: 'box',
            xMin: 0,
            xMax: -100,
            yMin: 0,
            yMax: -100,
            backgroundColor: 'rgba(99, 132, 255, 0.25)',
            borderColor: 'transparent',
          },
          Q4: {
            type: 'box',
            xMin: 0,
            xMax: 100,
            yMin: 0,
            yMax: -100,
            backgroundColor: 'rgba(132, 255, 255, 0.25)',
            borderColor: 'transparent',
          },
          Label1: {
            type: 'label',
            xValue: 50,
            yValue: 90,
            content: ['Quadrant 1'],
          },
          Label2: {
            type: 'label',
            xValue: -50,
            yValue: 90,
            content: ['Quadrant 2'],
          },
          Label3: {
            type: 'label',
            xValue: -50,
            yValue: -90,
            content: ['Quadrant 3'],
          },
          Label4: {
            type: 'label',
            xValue: 50,
            yValue: -90,
            content: ['Quadrant 4'],
          },
        },
      },
    },
  },
}
  `;

// bubble

export const bubbleChart = `

${generalInstruction}
this is the format for the bubble chart
 means it will paint bubbles in the chart 

 {
  type: 'bubble',
  data: {
    datasets: [
      {
        label: 'My First dataset',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 1,
        data: [
          {
            x: 62,
            y: 94,
            r: 9.8,
          },
          {
            x: -62,
            y: -34,
            r: 7.4,
          },
          {
            x: 8,
            y: 60,
            r: 1.8,
          },
          {
            x: -44,
            y: 59,
            r: 9.4,
          },
          {
            x: 64,
            y: 46,
            r: 6.8,
          },
          {
            x: 16,
            y: -95,
            r: 10.8,
          },
          {
            x: 95,
            y: -80,
            r: 1.8,
          },
        ],
      },
      {
        label: 'My Second dataset',
        backgroundColor: 'rgba(255, 159, 64, 0.5)',
        borderColor: 'rgb(255, 159, 64)',
        borderWidth: 1,
        data: [
          {
            x: -15,
            y: -28,
            r: 14.8,
          },
          {
            x: -31,
            y: -53,
            r: 11,
          },
          {
            x: -70,
            y: -74,
            r: 14,
          },
          {
            x: -48,
            y: -6,
            r: 7,
          },
          {
            x: -82,
            y: 34,
            r: 13.6,
          },
          {
            x: -89,
            y: -71,
            r: 16.8,
          },
          {
            x: 15,
            y: -38,
            r: 0.2,
          },
        ],
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: 'give titel',
    },
  },
}
`

export const scatter = `

${generalInstruction}
this is the format for the scatter chart

example:

{
  "type": "scatter",
  "data": {
    "datasets": [
      {
        "label": "My First dataset",
        "borderColor": "rgb(255, 99, 132)",
        "backgroundColor": "rgba(255, 99, 132, 0.2)",
        "data": [
          {
            "x": -49,
            "y": 40
          },
          {
            "x": -59,
            "y": -67
          },
          {
            "x": 84,
            "y": -31
          },
          {
            "x": -92,
            "y": -50
          },
          {
            "x": -21,
            "y": -39
          },
          {
            "x": -79,
            "y": 56
          },
          {
            "x": -25,
            "y": 81
          }
        ]
      },
      {
        "label": "My Second dataset",
        "borderColor": "rgb(54, 162, 235)",
        "backgroundColor": "rgba(54, 162, 235, 0.2)",
        "data": [
          {
            "x": 82,
            "y": 32
          },
          {
            "x": -88,
            "y": -59
          },
          {
            "x": 17,
            "y": 99
          },
          {
            "x": -84,
            "y": 12
          },
          {
            "x": -76,
            "y": 91
          },
          {
            "x": -98,
            "y": 71
          },
          {
            "x": -51,
            "y": -31
          }
        ]
      }
    ]
  },
  "options": {
    "title": {
      "display": true,
      "text": " give title"
    }
  }
}

`


export const donutChart = `
${generalInstruction}

this is the format for the donut chart

example: 
{
  type: 'doughnut',
  data: {
    datasets: [
      {
        data: [94, 25, 72, 70, 14],
        backgroundColor: [
          'rgb(255, 99, 132)',
          'rgb(255, 159, 64)',
          'rgb(255, 205, 86)',
          'rgb(75, 192, 192)',
          'rgb(54, 162, 235)',
        ],
        label: 'Dataset 1',
      },
    ],
    labels: ['Red', 'Orange', 'Yellow', 'Green', 'Blue'],
  },
  options: {
    title: {
      display: true,
      text: 'Chart.js Doughnut Chart',
    },
  },
}
`

export const complexDonutChart = `
${generalInstruction}
this is the format for the complex donut chart
example:
{
  type: 'doughnut',
  data: {
    datasets: [
      {
        label: 'Dataset: Subcategory',        
        labels: [ 'Car Hire','Fuel','8c/km road tax','Flights','Taxi','Unknown','River Surfing','Kayaking','Luge','Shopping','Eat Out','Insurance','Unknown','Phone','Does not balance','Camping Site','Holiday Park','Yoga Matts','Chemist','Car Gas','Intenational Transaction Fees'],        
        data: [ 1798,690,103,1709,177,7,512,306,141,416,240,448,128,120,0,87,84,18,12,11,0],
        backgroundColor: [ 'hsl(52.5, 100%, 50%)','hsl(52.5, 100%, 76%)','hsl(52.5, 100%, 90%)','hsl(190, 100%, 50%)','hsl(190, 100%, 86%)','hsl(190, 100%, 90%)','hsl(327.5, 100%, 50%)','hsl(327.5, 100%, 72%)','hsl(327.5, 100%, 90%)','hsl(105, 100%, 50%)','hsl(105, 100%, 90%)','hsl(242.5, 100%, 50%)','hsl(20, 100%, 50%)','hsl(20, 100%, 52%)','hsl(20, 100%, 90%)','hsl(157.5, 100%, 50%)','hsl(157.5, 100%, 80%)','hsl(295, 100%, 50%)','hsl(295, 100%, 80%)','hsl(295, 100%, 85%)','hsl(72.5, 100%, 50%)'     

        ],
      },
       {
        label: 'Dataset: Category',
        labels: [ 'Car','Airport','Adventure','Food','Insurance','Misc','Accommodation','Equipment','International Transaction Fees'],        
        data: [ 2591,1893,959,656,448,248,171,41,0],
        backgroundColor: [ 'hsl(52.5, 100%, 50%)','hsl(190, 100%, 50%)','hsl(327.5, 100%, 50%)','hsl(105, 100%, 50%)','hsl(242.5, 100%, 50%)','hsl(20, 100%, 50%)','hsl(157.5, 100%, 50%)','hsl(295, 100%, 50%)','hsl(72.5, 100%, 50%)'

        ],        
      },
    ],
  },
options: {
    cutoutPercentage: 38 ,
    animation: {
      animateRotate: true,
    },
    plugins: {
      doughnutlabel: {
        labels: [{ text: '$7,007', font: { size: 20 } }, { text: 'Total Cost' }],
     },
      datalabels: {
  formatter: (val, ctx) => {
  if (val < 100) return '';
  const label = ctx.chart.data.datasets[ctx.datasetIndex].labels[ctx.dataIndex];
  const formattedVal = Intl.NumberFormat('en-US').format(val);
  return label + ' $' + formattedVal;
},
        color: 'black',
        font: {
          size: 6,          
        },
        rotation: function(ctx) {
          const valuesBefore = ctx.dataset.data.slice(0, ctx.dataIndex).reduce((a, b) => a + b, 0);
          const sum = ctx.dataset.data.reduce((a, b) => a + b, 0);
          let rotation = ((valuesBefore + ctx.dataset.data[ctx.dataIndex] / 2) / sum * 360) + 90;
          if (rotation > 90 && rotation < 270) {
            rotation += 180;
          }
          return rotation;
        },
      },
    },
  },
}
`

export const pieChart = `

${generalInstruction}

this is the format for the pie chart

example:

{
  "type": "outlabeledPie",
  "data": {
    "labels": ["ONE", "TWO", "THREE", "FOUR", "FIVE"],
    "datasets": [{
        "backgroundColor": ["#FF3784", "#36A2EB", "#4BC0C0", "#F77825", "#9966FF"],
        "data": [1, 2, 3, 4, 5]
    }]
  },
  "options": {
    "plugins": {
      "legend": false,
      "outlabels": {
        "text": "%l %p",
        "color": "white",
        "stretch": 35,
        "font": {
          "resizable": true,
          "minSize": 12,
          "maxSize": 18
        }
      }
    }
  }
}
`

export const polarAreaChart = `

${generalInstruction}
this is the format for the polar area chart

example:

{
  type: 'polarArea',
  data: {
    datasets: [
      {
        data: [3, 56, 61, 78, 83],
        backgroundColor: [
          'rgba(255, 99, 132, 0.5)',
          'rgba(255, 159, 64, 0.5)',
          'rgba(255, 205, 86, 0.5)',
          'rgba(75, 192, 192, 0.5)',
          'rgba(54, 162, 235, 0.5)',
        ],
        label: 'My dataset',
      },
    ],
    labels: ['Red', 'Orange', 'Yellow', 'Green', 'Blue'],
  },
  options: {
    legend: {
      position: 'right',
    },
    title: {
      display: true,
      text: 'Chart.js Polar Area Chart',
    },
  },
}


`

export const sankeyChart = `

${generalInstruction}
this is the format for the sankey chart

example:

{
  type: 'sankey',
  data: {
    datasets: [
      {
        label: 'My sankey',
        data: [
          { from: 'a', to: 'b', flow: 10 },
          { from: 'a', to: 'c', flow: 5 },
          { from: 'b', to: 'c', flow: 10 },
          { from: 'd', to: 'c', flow: 7 },
        ],
        
        // Learn more about Sankey options here:
        // https://github.com/kurkle/chartjs-chart-sankey

        colorFrom: '#8dd3c7',
        colorTo: '#bebada',
        colorMode: 'gradient', // or 'from' or 'to' for solid colors

        // Optional labels
        labels: {
          a: 'Label A',
          b: 'Label B',
          c: 'Label C',
          d: 'Label D',
        },

        // Optional priority
        priority: {
          b: 1,
          d: 0,
        },

        // Optional column overrides
        column: {
          d: 1,
        },

        size: 'max', // or 'min' if flow overlap is preferred
      },
    ],
  },
}
`

export const waterfallChart = `

${generalInstruction}

this is the format for the waterfall chart
example:

{
  type: 'bar',
  data: {
    labels: [
      'Project Budget',
      'Iteration 1',
      'Iteration 2',
      'Iteration 3',
      'Iteration 4',
    ],
    datasets: [
      {
        data: [750, [500, 750], [360, 500], [200, 360], 200],
        backgroundColor: [
          'rgb(255, 0, 0)',
          'rgba(255, 0, 0, 0.8)',
          'rgba(255, 0, 0, 0.6)',
          'rgba(255, 0, 0, 0.4)',
          'rgba(255, 0, 0, 0.2)',
        ],
        categoryPercentage: 1,
        barPercentage: 0.98,
      },
    ],
  },
  options: {
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        ticks: {
          beginAtZero: true,
        },
      },
    },
  },
}

`

