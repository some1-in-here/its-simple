import { IllegalArgumentException } from "./error.ts";


export interface CommandArgs {
    getUrl(): URL,
}

export class VanillaArgsAdapter implements CommandArgs {
    private readonly args: string[];
    private readonly url 

    public constructor() {
        this.args = process.argv;

        this.url = this.extractUrl();
    }

    private extractArg(idx: number, errMsg: string) {
        let arg = this.args[2];
        if (!arg) {
            throw new IllegalArgumentException(errMsg)
        }
        return arg;
    }
    private extractUrl() {
        let strUrl = this.extractArg(1, "Provide <URL> via CLI arguments");
        let url = new URL(strUrl); 
        
        if (url.protocol !== "http:" && url.protocol !== "https:") {
            throw new Error("Only HTTP and HTTPS protocols supported");
        }

        return url;
    }

    public getUrl(): URL {
        return this.url;
    }
}
