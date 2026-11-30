export declare function buildButtonsMessage(opts: { text: string; footer?: string; buttons: Array<{ id?: string; text?: string }>; image?: any; video?: any }): any;
export declare function buildListMessage(opts: { title: string; description?: string; buttonText?: string; sections: any[]; footer?: string }): any;
export declare function buildCarouselMessage(opts: { text?: string; footer?: string; cards: any[] }): any;
export declare function sendClassicMessage(sock: any, jid: string, content: any, opts?: any): Promise<any>;
declare const _default: any;
export default _default;
