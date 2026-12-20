/* eslint-disable max-classes-per-file */
import { Serializable, type SerializationSettings, jsonIgnore, jsonName, jsonProperty } from "../../src/index.js";

export const collectWarnings = (paths: string[]): Partial<SerializationSettings> => ({
    onError: (error): void => {
        paths.push(error.path);
    }
});

export class Readings extends Serializable {

    @jsonProperty([Number], [String])
    public values: number[] | string[] = [];

    @jsonProperty([[Number]])
    public matrix: number[][] = [];

    @jsonProperty(Date, String)
    public timestamp: Date | string = "";

    @jsonProperty(Date, null)
    public recordedAt: Date | null = null;

}

export class Contact {

    @jsonName("label")
    @jsonProperty(String)
    public displayName: string = "";

    @jsonIgnore()
    public localOnly: boolean = true;

}

export class Directory extends Serializable {

    @jsonProperty(Contact)
    public primary: Contact = new Contact();

    @jsonProperty([Contact])
    public contacts: Contact[] = [];

}

export const directoryData = { primary: { label: "Ada" }, contacts: [{ label: "Lin" }, { label: "Sam" }] };
