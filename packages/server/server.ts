import express, { Request, Response } from 'express';
import { TicTacToeGame,TicTacToeAction, TicTacToeState } from '@game/shared';
import { NetworkController } from './network_controller';
import { IGame } from '@game/shared';
import { createServer } from 'http'; // Built-in Node module
import { Server } from 'socket.io';


const app = express();
app.use(express.json());
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" } 
});

const games = new Map<string, IGame<any, any>>();

interface GameRecipe {
    createState: () => any;
    createGame: (state: any, controller: any) => IGame<any, any>;
}

const gameRegistry: Record<string, GameRecipe> = {
    "tic-tac-toe": {
        createState: () => new TicTacToeState(),
        createGame: (s, c) => new TicTacToeGame(s, c)
    },
};

app.post('/game/create/:name', (req: Request, res: Response) => {
    const id = Math.random().toString(36).substring(7);
    const gameName = req.params.name as string;
    const recipe = gameRegistry[gameName];

    // 1. Check if the game type exists
    if (!recipe) {
        return res.status(404).json({ error: `Game type '${gameName}' not found.` });
    }
    const state = recipe.createState();
    const newGame: IGame<any,any> = recipe.createGame(state,new NetworkController<TicTacToeState,TicTacToeAction>(io));
    games[id] = newGame;
    
    res.status(201).json({ id, state: newGame.state });
});

app.get('/game/join/:id', (req: Request, res: Response) => {
    const game = games[req.params.id as string];
    if (!game) return res.status(404).send("Game not found");
    
    res.json({
        state: game.state,
        winner: game.state.get_winner(),
        isDone: game.state.is_done()
    });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));