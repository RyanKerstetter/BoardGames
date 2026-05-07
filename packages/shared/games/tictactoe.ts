import { IGame } from "../../server/game";

export class TicTacToeState {
    board: number[] = [];
    turn: number = 0;
    is_done(): boolean {
        if(this.get_winner() != -1){
            return true;
        }
        for(const i of this.board){
            if( i == 0){
                return false;
            }
        }
        return true;
    }

    get_winner(): number {
        const b = this.board;
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (const [a, b_idx, c] of lines) {
            if (b[a] !== -1 && b[a] === b[b_idx] && b[a] === b[c]) {
                return b[a];
            }
        }
        return -1; 
    }

    constructor(){
        this.board = []
        for(let i = 0; i < 9;i++){
            this.board[i] = -1;
        }
    }
}

export class TicTacToeAction {
    x: number;
    y: number;
    value: number;
    constructor(
        x: number,
        y: number,
        value: number
    ) {
        this.x = x;
        this.y = y;
        this.value = value;
    }
}

export class TicTacToeGame extends IGame<TicTacToeState,TicTacToeAction> {
    async _start(){
        while(!this.state.is_done()){
            let action: TicTacToeAction = await this.input_controller.prompt_player(this.state.turn,this.state,"place");
            while(this.state.turn != action.value || this.state.board[action.x + action.y * 3] != -1){
                action = await this.input_controller.prompt_player(this.state.turn,this.state,"incorrect");
            }
            this.state.board[action.x + action.y*3] = action.value;
            this.state.turn = (this.state.turn + 1) % 2;
        }
        const winner: number = this.state.get_winner();
        const loser: number = (winner + 1) % 2;
        if(winner != -1){ // This means we had a winner
            this.input_controller.message_player(winner,this.state,"winner");
            this.input_controller.message_player(loser,this.state,"loser");
        } else {
            this.input_controller.message_player(0,this.state,"tie");
            this.input_controller.message_player(1,this.state,"tie");
        }
    }
}