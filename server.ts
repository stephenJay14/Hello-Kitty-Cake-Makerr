import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Taste test endpoint using server-side Gemini API
app.post("/api/taste-test", async (req, res) => {
  try {
    const { activity, details } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      // Return a graceful mocking output if API KEY is not set
      // to make sure client doesn't crash, but still works
      return res.json({
        reviewer: "Hello Kitty",
        rating: 5,
        tasteReview: `This ${activity} looks absolutely darling! Since my oven is warm, I can smell the sweet vanilla aroma from here! 🌸`,
        personalLetter: `Dear Friend, thank you so much for baking with me today! I love the colors and toppings you chose. It shows how much love and sweet stardust you put into it. Let's make some sweet ribbon cookies next times! Love, Hello Kitty.`,
        celebrationSlogan: "Baking smiles, one sweet sprinkle at a time! 💕"
      });
    }

    const { shape, flavor, icingColor, toppings, secondaryDetails } = details || {};
    
    let foodDescription = "";
    if (activity === "cake") {
      foodDescription = `a custom cute cake shaped like a ${shape || 'circle'} with flavor ${flavor || 'strawberry'}, iced in beautiful ${icingColor || 'pink'}, and topped with: ${toppings?.join(", ") || 'sweet cherry'}.`;
    } else if (activity === "macaron") {
      foodDescription = `delicate small pastel macarons. Shell color is ${details?.shellColor || 'baby pink'}, filling is delicious ${details?.fillingFlavor || 'sweet cream'}, stamped with a cute ${details?.stampType || 'Hello Kitty Face'} stamp.`;
    } else if (activity === "boba") {
      foodDescription = `a sweet boba milk tea. Base flavor is ${details?.baseType || 'strawberry milk tea'}, ice level is ${details?.iceLevel || 'normal'}, sweet level is ${details?.sweetness || 'sweet'}, filled with ${details?.pearls || 'golden honey pearls'}, and topped with ${details?.whippedCream ? 'whipped cream and cute sprinkles' : 'delicious kitten biscuits'}.`;
    } else {
      foodDescription = `a yummy handmade sweet pastry pastry with toppings ${JSON.stringify(details)}`;
    }

    const promptText = `Please taste test and review our sweet creation. Here is what we just crafted:
    ${foodDescription}

    Evaluate this dessert in the character voice of Hello Kitty, My Melody, Cinnamoroll, Pompompurin, or Kuromi. Whichever character you choose, be extremely adorable, friendly, use cute exclamations (such as 'Oh my sweetness!', 'Mmm, delicious!', 'Waku waku!'), and maintain their signature personality. Output a rating out of 5 sweet hearts. Write a warm taste feedback and a lovely letter addressed to the baker.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: "You are Hello Kitty or one of her adorable Sanrio friends (My Melody, Keroppi, Pompompurin, Kuromi, Cinnamoroll). You write warm, adorable, sweet bakery reviews in character voice in response to children baking custom pastries, milk tea, or macarons together with you. Always respond with delightful JSON conforming exactly to the requested schema. Never break character.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reviewer: {
              type: Type.STRING,
              description: "The name of the character reviewing (e.g., Hello Kitty, My Melody, Cinnamoroll, Pompompurin, Kuromi)."
            },
            rating: {
              type: Type.INTEGER,
              description: "Flavor rating from 1 to 5 sweet hearts."
            },
            tasteReview: {
              type: Type.STRING,
              description: "A cute descriptive reaction evaluating the aesthetic details, colors, and flavors mentioned."
            },
            personalLetter: {
              type: Type.STRING,
              description: "An incredibly sweet personal letter written from the character to their baking friend."
            },
            celebrationSlogan: {
              type: Type.STRING,
              description: "A short, cheerful food-themed motto or cute catchphrase matching the vibe of the bake."
            }
          },
          required: ["reviewer", "rating", "tasteReview", "personalLetter", "celebrationSlogan"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    console.error("Error in AI Taste Test endpoint:", error);
    res.status(500).json({
      error: "Something went wrong while taste testing!",
      details: error.message
    });
  }
});

// Configure Vite middleware in development, serve dist/ statically in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
  });
}

startServer();
