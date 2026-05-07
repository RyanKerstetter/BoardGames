import { Server } from "socket.io"; // or your preferred library

export class NetworkController<State,Action> {

    private pendingPrompts = new Map<number, (value: Action) => void>();

    constructor(private io: Server) {
        this.io.on("connection", (socket) => {
            socket.on("submit_action", (data: { playerId: number, action: Action }) => {
                const resolve = this.pendingPrompts.get(data.playerId);
                if (resolve) {
                    resolve(data.action); // This "unblocks" the await!
                    this.pendingPrompts.delete(data.playerId);
                }
            });
        });
    }

    async prompt_player(player_id: number, state: State, message: string): Promise<Action> {
        // 1. Tell the player it's their turn via Socket
        this.io.to(`player_${player_id}`).emit("your_turn", state);

        // 2. Return a Promise that only finishes when 'resolve' is called
        return new Promise((resolve) => {
            this.pendingPrompts.set(player_id, resolve);
        });
    }

    message_player(player_id: number, state: State, message: string): void {
        this.io.to(`player_${player_id}`).emit("game_update", {
            state,
            message
        });
    }
}