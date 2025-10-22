import { GoogleGenAI } from "@google/genai";
import type { Player, Match } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateRustAlgorithm = async (): Promise<string> => {
  try {
    const prompt = `
    Generate a complete, functional, and well-commented Rust algorithm for creating a round-robin chess tournament schedule for exactly 7 players.

    The requirements are:
    1. There are always 7 players.
    2. Three matches are played each day.
    3. Since there's an odd number of players, one player must have a "bye" (not play) each day.
    4. The algorithm should generate the pairings for all necessary rounds to complete the tournament (where every player plays every other player once).
    5. After generating the schedule, print it to the console in a clear, day-by-day format.
    6. Include data structures for tracking player points (Win: 1 point, Draw: 0.5 points, Loss: 0 points).
    7. The final output should be a single, copy-pasteable Rust code block. Do not include explanations outside of the code comments. Start the code with \`fn main() {\` and wrap it all within that block or associated functions/structs. The code should be ready to compile and run with \`rustc\` and \`./main\`.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
    });

    // Clean up the response to ensure it's just the code block
    const text = response.text;
    const codeBlock = text.match(/```rust\s*([\s\S]*?)\s*```/);
    if (codeBlock && codeBlock[1]) {
      return codeBlock[1].trim();
    }
    return text.trim(); // Fallback to the full text

  } catch (error) {
    console.error("Error generating Rust algorithm:", error);
    return "Failed to generate algorithm. Please check your API key and network connection.";
  }
};

export const generateAiAnalysis = async (players: Player[], schedule: Match[], currentDay: number): Promise<string> => {
    const sortedPlayers = [...players].sort((a, b) => b.points - a.points || b.wins - a.wins)
      .map((p, index) => ({
          rank: index + 1,
          name: p.name,
          points: p.points,
          wins: p.wins,
          losses: p.losses,
          draws: p.draws,
      }));
    
    const todaysResults = schedule.map(match => {
        let resultText = '';
        if (match.result === 'p1_win') resultText = `${match.player1.name} won`;
        else if (match.result === 'p2_win') resultText = `${match.player2.name} won`;
        else if (match.result === 'draw') resultText = 'Draw';
        return `${match.player1.name} vs ${match.player2.name}: ${resultText}`;
    }).join('\n');

    const prompt = `
    You are an expert chess coach and commentator named "Coach Gemini".
    Analyze the current state of this 7-player round-robin chess tournament after Day ${currentDay}.

    Here is the current point table, ranked by points:
    ${JSON.stringify(sortedPlayers, null, 2)}

    Here are the results from Day ${currentDay}'s matches:
    ${todaysResults}

    Based on this data, provide a brief, engaging summary (like a sports commentator) for the players. Your analysis should:
    1.  Start with a confident opening, addressing the players.
    2.  Highlight the current leader(s) and their performance.
    3.  Mention any surprising results, upsets, or particularly close matches from the day.
    4.  Give a short, encouraging preview of what to look forward to in the next rounds.
    5.  Keep the total response under 150 words.
    6.  The tone should be insightful, positive, and exciting. Do not use markdown.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating AI analysis:", error);
        return "Failed to generate analysis. The coach is taking a coffee break.";
    }
};