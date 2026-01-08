// Example of how the preprocessing transforms the data

// BEFORE (Raw Manus Response):
const rawResponse = {
  "output": [
    {
      "content": [
        { "type": "output_text", "text": "Got it! I'll generate the two images for you." }
      ]
    },
    {
      "content": [
        {
          "type": "output_text",
          "text": "I've successfully generated both images for you"
        },
        {
          "type": "output_file",
          "fileUrl": "https://example.com/dog_eating_food.png",
          "fileName": "dog_eating_food.png",
          "mimeType": "image/png"
        },
        {
          "type": "output_file",
          "fileUrl": "https://example.com/dog_playing.png",
          "fileName": "dog_playing_in_park.png",
          "mimeType": "image/png"
        }
      ]
    }
  ]
};  

// AFTER (Preprocessed Response):
const cleanResponse = [
  {
    "type": "text",
    "content": "Got it! I'll generate the two images for you."
  },
  {
    "type": "text",
    "content": "I've successfully generated both images for you"
  },
  {
    "type": "element",
    "format": "img",
    "fileUrl": "https://example.com/dog_eating_food.png",
    "fileName": "dog_eating_food.png",
    "mimeType": "image/png"
  },
  {
    "type": "element",
    "format": "img",
    "fileUrl": "https://example.com/dog_playing.png",
    "fileName": "dog_playing_in_park.png",
    "mimeType": "image/png"
  }
];
