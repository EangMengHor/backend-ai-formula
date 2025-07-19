export const generalInstruction = `
this is the format for the visualization 

this is just example use your intelligence and create the configs and data as needed.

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