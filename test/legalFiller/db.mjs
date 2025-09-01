import { storeAutoFormFiller } from "../../src/db/services/MTR/storeAutoFormFiller.js"

(
    async function () {
        try {

            const data = await storeAutoFormFiller({
                documentName: "f1040x.pdf",
                formFieldData: [
                    {
                        "page": 0,
                        "fields": [
                            {
                                "name": "topmostSubform[0].Page1[0].f1_01[0]",
                                "position": {
                                    "x": 217,
                                    "y": 701.968
                                },
                                "rules": {
                                    "maxLength": 4,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 0,
                                "aiLabel": "This return is for calendar year (enter year)",
                                "whatToFill": "return year (e.g., 2023)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_02[0]",
                                "position": {
                                    "x": 440.2,
                                    "y": 701.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 1,
                                "aiLabel": "or fiscal year (enter month and year ended)",
                                "whatToFill": "fiscal year ended (e.g., 06/2023)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_03[0]",
                                "position": {
                                    "x": 36,
                                    "y": 677.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 2,
                                "aiLabel": "Your first name and middle initial",
                                "whatToFill": "taxpayer first name and middle initial"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_04[0]",
                                "position": {
                                    "x": 274.6,
                                    "y": 677.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 3,
                                "aiLabel": "Last name",
                                "whatToFill": "taxpayer last name"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_05[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 677.967
                                },
                                "rules": {
                                    "maxLength": 9,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 4,
                                "aiLabel": "Your social security number",
                                "whatToFill": "taxpayer SSN"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_06[0]",
                                "position": {
                                    "x": 36,
                                    "y": 653.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 5,
                                "aiLabel": "If joint return, spouse's first name and middle initial",
                                "whatToFill": "spouse first name and middle initial"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_07[0]",
                                "position": {
                                    "x": 274.6,
                                    "y": 653.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 6,
                                "aiLabel": "Spouse's last name",
                                "whatToFill": "spouse last name"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_08[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 653.966
                                },
                                "rules": {
                                    "maxLength": 9,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 7,
                                "aiLabel": "Spouse's social security number",
                                "whatToFill": "spouse SSN"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_09[0]",
                                "position": {
                                    "x": 36,
                                    "y": 629.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 8,
                                "aiLabel": "Home address (number and street). If you have a P.O. box, see instructions.",
                                "whatToFill": "home address street"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_10[0]",
                                "position": {
                                    "x": 389.8,
                                    "y": 629.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 9,
                                "aiLabel": "Apt. no.",
                                "whatToFill": "apartment number"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_11[0]",
                                "position": {
                                    "x": 36,
                                    "y": 605.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 10,
                                "aiLabel": "City, town, or post office. If you have a foreign address, also complete spaces below.",
                                "whatToFill": "city or post office"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_12[0]",
                                "position": {
                                    "x": 303.4,
                                    "y": 605.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 11,
                                "aiLabel": "State",
                                "whatToFill": "state"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_13[0]",
                                "position": {
                                    "x": 375.4,
                                    "y": 605.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 12,
                                "aiLabel": "ZIP code",
                                "whatToFill": "zip code"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_14[0]",
                                "position": {
                                    "x": 36,
                                    "y": 581.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 13,
                                "aiLabel": "Foreign country name",
                                "whatToFill": "foreign country"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_15[0]",
                                "position": {
                                    "x": 224.2,
                                    "y": 581.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 14,
                                "aiLabel": "Foreign province/state/county",
                                "whatToFill": "foreign province/state/county"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Address_ReadOrder[0].f1_16[0]",
                                "position": {
                                    "x": 375.4,
                                    "y": 581.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 15,
                                "aiLabel": "Foreign postal code",
                                "whatToFill": "foreign postal code"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].c1_1[0]",
                                "position": {
                                    "x": 489.6,
                                    "y": 584.969
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 16,
                                "aiLabel": "Presidential Election Campaign - You",
                                "whatToFill": "checkbox for campaign fund - you"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].c1_2[0]",
                                "position": {
                                    "x": 525.6,
                                    "y": 584.969
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 17,
                                "aiLabel": "Presidential Election Campaign - Spouse",
                                "whatToFill": "checkbox for campaign fund - spouse"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].c1_3[0]",
                                "position": {
                                    "x": 36,
                                    "y": 546.469
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 18,
                                "aiLabel": "Filing status - Single",
                                "whatToFill": "checkbox - Single"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].c1_3[1]",
                                "position": {
                                    "x": 79.2,
                                    "y": 546.469
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 19,
                                "aiLabel": "Filing status - Married filing jointly",
                                "whatToFill": "checkbox - Married filing jointly"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].c1_3[2]",
                                "position": {
                                    "x": 172.8,
                                    "y": 546.469
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 20,
                                "aiLabel": "Filing status - Married filing separately (MFS)",
                                "whatToFill": "checkbox - Married filing separately"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].c1_3[3]",
                                "position": {
                                    "x": 309.6,
                                    "y": 546.469
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 21,
                                "aiLabel": "Filing status - Head of household (HOH)",
                                "whatToFill": "checkbox - Head of household"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].c1_3[4]",
                                "position": {
                                    "x": 432,
                                    "y": 546.469
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 22,
                                "aiLabel": "Filing status - Qualifying surviving spouse (QSS)",
                                "whatToFill": "checkbox - Qualifying surviving spouse"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_17[0]",
                                "position": {
                                    "x": 345.6,
                                    "y": 515.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 23,
                                "aiLabel": "If you checked the MFS box, enter the name of your spouse unless you are amending a Form 1040-NR. If you checked the HOH or QSS box, enter the child's name if the qualifying person is a child but not your dependent:",
                                "whatToFill": "spouse/child name (if MFS/HOH/QSS)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line1[0].Adjusted[0].c1_4[0]",
                                "position": {
                                    "x": 344.8,
                                    "y": 445.97
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 24,
                                "aiLabel": "A. Original amount reported or as previously adjusted (see instructions)",
                                "whatToFill": "column A values"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line1[0].f1_18[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 443.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 25,
                                "aiLabel": "1 Adjusted gross income. If a net operating loss (NOL) carryback is included, check here",
                                "whatToFill": "AGI - column A"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line1[0].f1_19[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 443.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 26,
                                "aiLabel": "1 Adjusted gross income. If a net operating loss (NOL) carryback is included, check here",
                                "whatToFill": "AGI - column B"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line1[0].f1_20[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 443.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 27,
                                "aiLabel": "1 Adjusted gross income. If a net operating loss (NOL) carryback is included, check here",
                                "whatToFill": "AGI - column C"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line2[0].f1_21[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 431.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 28,
                                "aiLabel": "2 Itemized deductions or standard deduction",
                                "whatToFill": "itemized or standard deductions - column A"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line2[0].f1_22[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 431.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 29,
                                "aiLabel": "2 Itemized deductions or standard deduction",
                                "whatToFill": "itemized or standard deductions - column B"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line2[0].f1_23[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 431.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 30,
                                "aiLabel": "2 Itemized deductions or standard deduction",
                                "whatToFill": "itemized or standard deductions - column C"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line3[0].f1_24[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 419.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 31,
                                "aiLabel": "3 Subtract line 2 from line 1",
                                "whatToFill": "line 3 (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line3[0].f1_25[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 419.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 32,
                                "aiLabel": "3 Subtract line 2 from line 1",
                                "whatToFill": "line 3 (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line3[0].f1_26[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 419.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 33,
                                "aiLabel": "3 Subtract line 2 from line 1",
                                "whatToFill": "line 3 (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line4a[0].f1_27[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 407.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 34,
                                "aiLabel": "4a Reserved for future use",
                                "whatToFill": "line 4a (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line4a[0].f1_28[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 407.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 35,
                                "aiLabel": "4a Reserved for future use",
                                "whatToFill": "line 4a (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line4a[0].f1_29[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 407.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 36,
                                "aiLabel": "4a Reserved for future use",
                                "whatToFill": "line 4a (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line4b[0].f1_30[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 395.974
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 37,
                                "aiLabel": "4b Qualified business income deduction",
                                "whatToFill": "QBI deduction (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line4b[0].f1_31[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 395.974
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 38,
                                "aiLabel": "4b Qualified business income deduction",
                                "whatToFill": "QBI deduction (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line4b[0].f1_32[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 395.974
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 39,
                                "aiLabel": "4b Qualified business income deduction",
                                "whatToFill": "QBI deduction (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line5[0].f1_33[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 371.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 40,
                                "aiLabel": "5 Taxable income. Subtract line 4b from line 3. If the result for column C is zero or less, enter -0- in column C",
                                "whatToFill": "taxable income (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line5[0].f1_34[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 371.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 41,
                                "aiLabel": "5 Taxable income. Subtract line 4b from line 3. If the result for column C is zero or less, enter -0- in column C",
                                "whatToFill": "taxable income (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_IncomeDeductions[0].Line5[0].f1_35[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 371.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 42,
                                "aiLabel": "5 Taxable income. Subtract line 4b from line 3. If the result for column C is zero or less, enter -0- in column C",
                                "whatToFill": "taxable income (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line6[0].Tax[0].f1_36[0]",
                                "position": {
                                    "x": 64.8,
                                    "y": 335.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 43,
                                "aiLabel": "Enter method(s) used to figure tax (see instructions):",
                                "whatToFill": "method used for tax (text)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line6[0].f1_37[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 335.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 44,
                                "aiLabel": "6 Tax. Enter method(s) used to figure tax (see instructions):",
                                "whatToFill": "tax - column A"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line6[0].f1_38[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 335.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 45,
                                "aiLabel": "6 Tax. Enter method(s) used to figure tax (see instructions):",
                                "whatToFill": "tax - column B"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line6[0].f1_39[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 335.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 46,
                                "aiLabel": "6 Tax. Enter method(s) used to figure tax (see instructions):",
                                "whatToFill": "tax - column C"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line7[0].Credits[0].c1_5[0]",
                                "position": {
                                    "x": 344.8,
                                    "y": 313.969
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 47,
                                "aiLabel": "7 Nonrefundable credits. If a general business credit carryback is included, check here",
                                "whatToFill": "nonrefundable credits (text/cbox)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line7[0].f1_40[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 311.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 48,
                                "aiLabel": "7 Nonrefundable credits. If a general business credit carryback is included, check here",
                                "whatToFill": "nonrefundable credits (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line7[0].f1_41[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 311.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 49,
                                "aiLabel": "7 Nonrefundable credits. If a general business credit carryback is included, check here",
                                "whatToFill": "nonrefundable credits (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line7[0].f1_42[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 311.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 50,
                                "aiLabel": "7 Nonrefundable credits. If a general business credit carryback is included, check here",
                                "whatToFill": "nonrefundable credits (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line8[0].f1_43[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 299.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 51,
                                "aiLabel": "8 Subtract line 7 from line 6. If the result is zero or less, enter -0-",
                                "whatToFill": "line 8 (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line8[0].f1_44[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 299.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 52,
                                "aiLabel": "8 Subtract line 7 from line 6. If the result is zero or less, enter -0-",
                                "whatToFill": "line 8 (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line8[0].f1_45[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 299.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 53,
                                "aiLabel": "8 Subtract line 7 from line 6. If the result is zero or less, enter -0-",
                                "whatToFill": "line 8 (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line9[0].f1_46[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 287.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 54,
                                "aiLabel": "9 Reserved for future use",
                                "whatToFill": "line 9 (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line9[0].f1_47[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 287.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 55,
                                "aiLabel": "9 Reserved for future use",
                                "whatToFill": "line 9 (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line9[0].f1_48[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 287.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 56,
                                "aiLabel": "9 Reserved for future use",
                                "whatToFill": "line 9 (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line10[0].f1_49[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 275.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 57,
                                "aiLabel": "10 Other taxes",
                                "whatToFill": "other taxes (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line10[0].f1_50[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 275.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 58,
                                "aiLabel": "10 Other taxes",
                                "whatToFill": "other taxes (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line10[0].f1_51[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 275.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 59,
                                "aiLabel": "10 Other taxes",
                                "whatToFill": "other taxes (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line11[0].f1_52[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 263.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 60,
                                "aiLabel": "11 Total tax. Add lines 8 and 10",
                                "whatToFill": "total tax (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line11[0].f1_53[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 263.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 61,
                                "aiLabel": "11 Total tax. Add lines 8 and 10",
                                "whatToFill": "total tax (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_TaxLiability[0].Line11[0].f1_54[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 263.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 62,
                                "aiLabel": "11 Total tax. Add lines 8 and 10",
                                "whatToFill": "total tax (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line12[0].f1_55[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 227.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 63,
                                "aiLabel": "12 Federal income tax withheld and excess social security and tier 1 RRTA tax withheld. (If changing, see instructions.)",
                                "whatToFill": "tax withheld (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line12[0].f1_56[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 227.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 64,
                                "aiLabel": "12 Federal income tax withheld and excess social security and tier 1 RRTA tax withheld. (If changing, see instructions.)",
                                "whatToFill": "tax withheld (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line12[0].f1_57[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 227.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 65,
                                "aiLabel": "12 Federal income tax withheld and excess social security and tier 1 RRTA tax withheld. (If changing, see instructions.)",
                                "whatToFill": "tax withheld (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line13[0].f1_58[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 215.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 66,
                                "aiLabel": "13 Estimated tax payments, including amount applied from prior year's return",
                                "whatToFill": "estimated payments (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line13[0].f1_59[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 215.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 67,
                                "aiLabel": "13 Estimated tax payments, including amount applied from prior year's return",
                                "whatToFill": "estimated payments (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line13[0].f1_60[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 215.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 68,
                                "aiLabel": "13 Estimated tax payments, including amount applied from prior year's return",
                                "whatToFill": "estimated payments (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line14[0].f1_61[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 203.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 69,
                                "aiLabel": "14 Earned income credit (EIC)",
                                "whatToFill": "EIC (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line14[0].f1_62[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 203.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 70,
                                "aiLabel": "14 Earned income credit (EIC)",
                                "whatToFill": "EIC (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line14[0].f1_63[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 203.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 71,
                                "aiLabel": "14 Earned income credit (EIC)",
                                "whatToFill": "EIC (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].c1_6[0]",
                                "position": {
                                    "x": 166.6,
                                    "y": 193.97
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 72,
                                "aiLabel": "15 Refundable credits from: - Schedule 8812 Form(s) - 2439 - 4136 - 8863 - 8885 - 8962 or - other (specify):",
                                "whatToFill": "refundable credits Schedule 8812 (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].c1_7[0]",
                                "position": {
                                    "x": 280.8,
                                    "y": 193.97
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 73,
                                "aiLabel": "15 Refundable credits Form 2439",
                                "whatToFill": "refundable credits 2439 (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].c1_8[0]",
                                "position": {
                                    "x": 324,
                                    "y": 193.97
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 74,
                                "aiLabel": "15 Refundable credits Form 4136",
                                "whatToFill": "refundable credits 4136 (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].c1_9[0]",
                                "position": {
                                    "x": 64.8,
                                    "y": 181.968
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 75,
                                "aiLabel": "15 Refundable credits Form 8863",
                                "whatToFill": "refundable credits 8863 (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].c1_10[0]",
                                "position": {
                                    "x": 109,
                                    "y": 181.968
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 76,
                                "aiLabel": "15 Refundable credits Form 8885",
                                "whatToFill": "refundable credits 8885 (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].c1_11[0]",
                                "position": {
                                    "x": 151.2,
                                    "y": 181.968
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 77,
                                "aiLabel": "15 Refundable credits Form 8962",
                                "whatToFill": "refundable credits 8962 (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].c1_12[0]",
                                "position": {
                                    "x": 202.6,
                                    "y": 181.968
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 78,
                                "aiLabel": "15 Refundable credits other (specify):",
                                "whatToFill": "refundable credits other (specify)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].Refundable[0].f1_64[0]",
                                "position": {
                                    "x": 273.6,
                                    "y": 179.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 79,
                                "aiLabel": "15 Refundable credits",
                                "whatToFill": "refundable credits (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].f1_65[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 179.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 80,
                                "aiLabel": "15 Refundable credits",
                                "whatToFill": "refundable credits (A)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].f1_66[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 179.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 81,
                                "aiLabel": "15 Refundable credits",
                                "whatToFill": "refundable credits (B)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].Table_Payments[0].Line15[0].f1_67[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 179.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 82,
                                "aiLabel": "15 Refundable credits",
                                "whatToFill": "refundable credits (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_68[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 155.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 83,
                                "aiLabel": "16 Total amount paid with request for extension of time to file, tax paid with original return, and additional tax paid after return was filed",
                                "whatToFill": "payment with extension/original/additional (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_69[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 143.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 84,
                                "aiLabel": "17 Total payments. Add lines 12 through 15, column C, and line 16",
                                "whatToFill": "total payments (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_70[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 119.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 85,
                                "aiLabel": "18 Overpayment, if any, as shown on original return or as previously adjusted by the IRS",
                                "whatToFill": "overpayment on original return (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_71[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 107.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 86,
                                "aiLabel": "19 Subtract line 18 from line 17. (If less than zero, see instructions.)",
                                "whatToFill": "line 19 result (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_72[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 95.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 87,
                                "aiLabel": "20 Amount you owe. If line 11, column C, is more than line 19, enter the difference",
                                "whatToFill": "amount you owe (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_73[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 83.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 88,
                                "aiLabel": "21 If line 11, column C, is less than line 19, enter the difference. This is the amount overpaid on this return",
                                "whatToFill": "overpaid amount (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_74[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 71.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 89,
                                "aiLabel": "22 Amount of line 21 you want refunded to you",
                                "whatToFill": "refund amount (C)"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_75[0]",
                                "position": {
                                    "x": 291.005,
                                    "y": 59.966
                                },
                                "rules": {
                                    "maxLength": 4,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 90,
                                "aiLabel": "23 Amount of line 21 you want applied to your (enter year): estimated tax",
                                "whatToFill": "applied to estimated tax year"
                            },
                            {
                                "name": "topmostSubform[0].Page1[0].f1_76[0]",
                                "position": {
                                    "x": 424.8,
                                    "y": 59.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 91,
                                "aiLabel": "Estimated tax - year",
                                "whatToFill": "year for estimated tax credit"
                            }
                        ]
                    },
                    {
                        "page": 1,
                        "fields": [
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line24[0].f2_01[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 683.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 0,
                                "aiLabel": "Original number of dependents reported or as previously adjusted",
                                "whatToFill": "total dependents originally reported on 1040"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line24[0].f2_02[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 683.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 1,
                                "aiLabel": "Net change—amount of increase or (decrease)",
                                "whatToFill": "increase or decrease in dependents"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line24[0].f2_03[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 683.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 2,
                                "aiLabel": "Correct number",
                                "whatToFill": "total correct dependents for amended return"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line25[0].f2_04[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 671.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 3,
                                "aiLabel": "Your dependent children who lived with you",
                                "whatToFill": "number of children who lived with you"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line25[0].f2_05[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 671.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 4,
                                "aiLabel": "Your dependent children who lived with you (net change)",
                                "whatToFill": "net change children lived with you"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line25[0].f2_06[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 671.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 5,
                                "aiLabel": "Your dependent children who lived with you (correct)",
                                "whatToFill": "correct number children lived with you"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line26[0].f2_07[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 659.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 6,
                                "aiLabel": "Reserved for future use (Line 26)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line26[0].f2_08[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 659.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 7,
                                "aiLabel": "Reserved for future use (Line 26 net change)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line26[0].f2_09[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 659.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 8,
                                "aiLabel": "Reserved for future use (Line 26 correct)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line27[0].f2_10[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 647.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 9,
                                "aiLabel": "Other dependents",
                                "whatToFill": "other dependents"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line27[0].f2_11[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 647.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 10,
                                "aiLabel": "Other dependents (net change)",
                                "whatToFill": "net change other dependents"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line27[0].f2_12[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 647.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 11,
                                "aiLabel": "Other dependents (correct)",
                                "whatToFill": "correct number other dependents"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line28[0].f2_13[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 635.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 12,
                                "aiLabel": "Reserved for future use (Line 28)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line28[0].f2_14[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 635.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 13,
                                "aiLabel": "Reserved for future use (Line 28 net change)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line28[0].f2_15[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 635.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 14,
                                "aiLabel": "Reserved for future use (Line 28 correct)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line29[0].f2_16[0]",
                                "position": {
                                    "x": 381.6,
                                    "y": 623.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 15,
                                "aiLabel": "Reserved for future use (Line 29)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line29[0].f2_17[0]",
                                "position": {
                                    "x": 446.4,
                                    "y": 623.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 16,
                                "aiLabel": "Reserved for future use (Line 29 net change)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Lines24-29[0].Line29[0].f2_18[0]",
                                "position": {
                                    "x": 511.2,
                                    "y": 623.973
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": true,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "right",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 17,
                                "aiLabel": "Reserved for future use (Line 29 correct)",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Dependents_ReadOrder[0].c2_1[0]",
                                "position": {
                                    "x": 58,
                                    "y": 530.969
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 18,
                                "aiLabel": "List ALL dependents (children and others) claimed on this amended return",
                                "whatToFill": "start of dependents table"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row1[0].f2_19[0]",
                                "position": {
                                    "x": 86.4,
                                    "y": 563.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 19,
                                "aiLabel": "Dependent's first and last name (row 1)",
                                "whatToFill": "dependent name"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row1[0].f2_20[0]",
                                "position": {
                                    "x": 280.8,
                                    "y": 563.969
                                },
                                "rules": {
                                    "maxLength": 11,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 20,
                                "aiLabel": "Dependent's social security number (row 1)",
                                "whatToFill": "dependent SSN"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row1[0].f2_21[0]",
                                "position": {
                                    "x": 361,
                                    "y": 563.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 21,
                                "aiLabel": "Relationship to you (row 1)",
                                "whatToFill": "dependent relationship"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row1[0].c2_2[0]",
                                "position": {
                                    "x": 474.8,
                                    "y": 565.969
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 22,
                                "aiLabel": "Child tax credit (row 1)",
                                "whatToFill": "check if child tax credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row1[0].c2_2[1]",
                                "position": {
                                    "x": 539.6,
                                    "y": 565.969
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 23,
                                "aiLabel": "Credit for other dependents (row 1)",
                                "whatToFill": "check if other dependent credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row2[0].f2_22[0]",
                                "position": {
                                    "x": 86.4,
                                    "y": 551.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 24,
                                "aiLabel": "Dependent's first and last name (row 2)",
                                "whatToFill": "dependent name"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row2[0].f2_23[0]",
                                "position": {
                                    "x": 280.8,
                                    "y": 551.97
                                },
                                "rules": {
                                    "maxLength": 11,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 25,
                                "aiLabel": "Dependent's social security number (row 2)",
                                "whatToFill": "dependent SSN"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row2[0].f2_24[0]",
                                "position": {
                                    "x": 361,
                                    "y": 551.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 26,
                                "aiLabel": "Relationship to you (row 2)",
                                "whatToFill": "dependent relationship"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row2[0].c2_3[0]",
                                "position": {
                                    "x": 474.8,
                                    "y": 553.97
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 27,
                                "aiLabel": "Child tax credit (row 2)",
                                "whatToFill": "check if child tax credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row2[0].c2_3[1]",
                                "position": {
                                    "x": 539.6,
                                    "y": 553.97
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 28,
                                "aiLabel": "Credit for other dependents (row 2)",
                                "whatToFill": "check if other dependent credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row3[0].f2_25[0]",
                                "position": {
                                    "x": 86.4,
                                    "y": 539.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 29,
                                "aiLabel": "Dependent's first and last name (row 3)",
                                "whatToFill": "dependent name"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row3[0].f2_26[0]",
                                "position": {
                                    "x": 280.8,
                                    "y": 539.971
                                },
                                "rules": {
                                    "maxLength": 11,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 30,
                                "aiLabel": "Dependent's social security number (row 3)",
                                "whatToFill": "dependent SSN"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row3[0].f2_27[0]",
                                "position": {
                                    "x": 361,
                                    "y": 539.971
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 31,
                                "aiLabel": "Relationship to you (row 3)",
                                "whatToFill": "dependent relationship"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row3[0].c2_4[0]",
                                "position": {
                                    "x": 474.8,
                                    "y": 541.971
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 32,
                                "aiLabel": "Child tax credit (row 3)",
                                "whatToFill": "check if child tax credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row3[0].c2_4[1]",
                                "position": {
                                    "x": 539.6,
                                    "y": 541.971
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 33,
                                "aiLabel": "Credit for other dependents (row 3)",
                                "whatToFill": "check if other dependent credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row4[0].f2_28[0]",
                                "position": {
                                    "x": 86.4,
                                    "y": 527.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 34,
                                "aiLabel": "Dependent's first and last name (row 4)",
                                "whatToFill": "dependent name"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row4[0].f2_29[0]",
                                "position": {
                                    "x": 280.8,
                                    "y": 527.972
                                },
                                "rules": {
                                    "maxLength": 11,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 35,
                                "aiLabel": "Dependent's social security number (row 4)",
                                "whatToFill": "dependent SSN"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row4[0].f2_30[0]",
                                "position": {
                                    "x": 361,
                                    "y": 527.972
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 36,
                                "aiLabel": "Relationship to you (row 4)",
                                "whatToFill": "dependent relationship"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row4[0].c2_5[0]",
                                "position": {
                                    "x": 474.8,
                                    "y": 529.972
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 37,
                                "aiLabel": "Child tax credit (row 4)",
                                "whatToFill": "check if child tax credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].Table_Dependents[0].Row4[0].c2_5[1]",
                                "position": {
                                    "x": 539.6,
                                    "y": 529.972
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 38,
                                "aiLabel": "Credit for other dependents (row 4)",
                                "whatToFill": "check if other dependent credit"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_31[0]",
                                "position": {
                                    "x": 57.6,
                                    "y": 383.966
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": true
                                },
                                "index": 39,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_32[0]",
                                "position": {
                                    "x": 332.2,
                                    "y": 311.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 40,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_33[0]",
                                "position": {
                                    "x": 504,
                                    "y": 311.969
                                },
                                "rules": {
                                    "maxLength": 6,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "HelveticaLTStd-Bold",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 41,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_34[0]",
                                "position": {
                                    "x": 332.2,
                                    "y": 281.97
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 42,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_35[0]",
                                "position": {
                                    "x": 504,
                                    "y": 281.97
                                },
                                "rules": {
                                    "maxLength": 6,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "HelveticaLTStd-Bold",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 43,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_36[0]",
                                "position": {
                                    "x": 133.6,
                                    "y": 269.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 44,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_37[0]",
                                "position": {
                                    "x": 324,
                                    "y": 269.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 45,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_38[0]",
                                "position": {
                                    "x": 93.6,
                                    "y": 245.967
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 46,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_39[0]",
                                "position": {
                                    "x": 454.6,
                                    "y": 245.967
                                },
                                "rules": {
                                    "maxLength": 11,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 47,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].c2_6[0]",
                                "position": {
                                    "x": 518.4,
                                    "y": 248.97
                                },
                                "rules": {
                                    "maxLength": null,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": null,
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": null,
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {}
                                },
                                "index": 48,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_40[0]",
                                "position": {
                                    "x": 141.6,
                                    "y": 233.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 49,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_41[0]",
                                "position": {
                                    "x": 493.6,
                                    "y": 233.968
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 50,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_42[0]",
                                "position": {
                                    "x": 149.6,
                                    "y": 221.969
                                },
                                "rules": {
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "left",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 51,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            },
                            {
                                "name": "topmostSubform[0].Page2[0].f2_43[0]",
                                "position": {
                                    "x": 493.6,
                                    "y": 221.969
                                },
                                "rules": {
                                    "maxLength": 10,
                                    "minLength": null,
                                    "required": false,
                                    "readOnly": false,
                                    "hidden": false,
                                    "noExport": false,
                                    "locked": false,
                                    "format": null,
                                    "mask": null,
                                    "validate": null,
                                    "calculate": null,
                                    "defaultStyle": null,
                                    "richText": false,
                                    "fileSelect": false,
                                    "multiSelect": false,
                                    "sort": false,
                                    "spellCheck": true,
                                    "scrollLongText": false,
                                    "password": false,
                                    "commitOnSelChange": false,
                                    "textAlignment": "center",
                                    "border": null,
                                    "background": {
                                        "color": null,
                                        "pattern": null
                                    },
                                    "font": {
                                        "name": "Helvetica",
                                        "size": 8,
                                        "color": {
                                            "r": 0,
                                            "g": 0,
                                            "b": 0.502
                                        }
                                    },
                                    "fieldFlags": [],
                                    "annotationFlags": [],
                                    "actions": {},
                                    "multiline": false
                                },
                                "index": 52,
                                "aiLabel": "void",
                                "whatToFill": "void"
                            }
                        ]
                    }
                ]
            })
            console.log(data, "form data !")

        } catch (error) {



        }
    }
)()