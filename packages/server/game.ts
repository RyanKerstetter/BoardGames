import { NetworkController } from "./network_controller";
export abstract class IGame<State,Action> {
    input_controller: NetworkController<State,Action>;
    state: State;
    started: boolean = false;
    constructor(start_state: State,input_controller: NetworkController<State,Action>){
        this.input_controller = input_controller;
        this.state = start_state;
    }


    start() : void {
        this.started = true;
        this._start();
    }
    protected abstract _start(): void;
    abstract add_player(): void;
}