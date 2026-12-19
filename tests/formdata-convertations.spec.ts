/* eslint-disable max-statements */
/* eslint-disable max-lines-per-function */

void import("reflect-metadata"); // Polyfill
import { describe, it } from "node:test";
import type { Friend as IFriend } from "./models/User.js";
import { Serializable } from "../src/classes/Serializable.js";
import { assert } from "chai";
import { jsonProperty } from "../src/decorators/JsonProperty.js";

describe("FormData array keys and missing values", () => {
    it("keeps full indices in scalar matrices, including positions after missing elements", () => {
        const grid = Object.assign(new Serializable(), {
            cells: [[0, null, 2], [void 0, 4]],
            tags: ["a", void 0, "b"]
        });
        const form = grid.toFormData("data");
        assert.deepEqual([...form.entries()], [
            ["data.cells[0][0]", "0"],
            ["data.cells[0][2]", "2"],
            ["data.cells[1][1]", "4"],
            ["data.tags", "a"],
            ["data.tags", "b"]
        ]);
    });

    it("omits invalid dates while keeping valid dates and files under repeated keys", () => {
        const invalid = new Date(Number.NaN);
        const upload = Object.assign(new Serializable(), {
            invalid,
            timestamps: [new Date(0), invalid, new Date(1)],
            files: [new File(["A"], "a.txt"), new File(["B"], "b.txt")]
        });
        const form = upload.toFormData();
        assert.isFalse(form.has("invalid"));
        assert.deepEqual(form.getAll("timestamps"), [new Date(0).toISOString(), new Date(1).toISOString()]);
        assert.deepEqual(form.getAll("files"), upload.files);
    });
});

describe("FormData convertation", () => {
    it("class can be converted to FormData", async () => {
        const { User } = await import("./models/User.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });

        const [object] = Reflect.get(json, "default");

        const user = new User().fromJSON(object);

        const formData = user.toFormData();

        assert.isTrue(user instanceof User);
        assert.isTrue(formData.has("id"), "form don't have field id");
        assert.strictEqual(user.id, formData.get("id"), "id is not equal");
        assert.strictEqual(String(user.index), formData.get("index"), "index is not equal");
        assert.strictEqual(user.guid, formData.get("guid"), "guid is not equal");
        assert.strictEqual(String(user.isActive), formData.get("isActive"), "isActive is not equal");
        assert.strictEqual(user.balance, formData.get("balance"), "balance is not equal");
        assert.strictEqual(user.picture, formData.get("picture"), "picture is not equal");
        assert.strictEqual(String(user.age), formData.get("age"), "age is not equal");
        assert.strictEqual(user.eyeColor, formData.get("eyeColor"), "eyeColor is not equal");
        assert.strictEqual(user.name, formData.get("name"), "name is not equal");
        assert.strictEqual(user.company, formData.get("company"), "company is not equal");
        assert.strictEqual(user.email, formData.get("email"), "email is not equal");
        assert.strictEqual(user.phone, formData.get("phone"), "phone is not equal");
        assert.strictEqual(user.address, formData.get("address"), "address is not equal");
        assert.strictEqual(user.about, formData.get("about"), "about is not equal");
        assert.strictEqual(String(user.latitude), formData.get("latitude"), "latitude is not equal");
        assert.strictEqual(String(user.longitude), formData.get("longitude"), "longitude is not equal");
        assert.deepEqual(user.tags, formData.getAll("tags"), "tags is not equal");
        assert.strictEqual(user.greeting, formData.get("greeting"), "greeting is not equal");
        assert.strictEqual(user.favoriteFruit, formData.get("favoriteFruit"), "favoriteFruit is not equal");

        user.friends.forEach((friend: IFriend, index: number) => {
            assert.strictEqual(
                String(friend.id),
                formData.get(`friends[${index.toString()}].id`),
                `friend ${String(index)} id is not equal`
            );
            assert.strictEqual(
                friend.name,
                formData.get(`friends[${index.toString()}].name`),
                `friend ${String(index)} name is not equal`
            );
        });
    });

    it("nested plain objects are converted to FormData with dot notation", () => {
        class Employee extends Serializable {

            @jsonProperty(String)
            public name: string = "";

            @jsonProperty(Object)
            public address: object = {};

            @jsonProperty([Object])
            public phoneNumbers: object[] = [];

        }

        const employee = new Employee().fromJSON({
            name: "John Doe",
            address: { city: "New York", zip: "10001" },
            phoneNumbers: [{ number: "111" }, { number: "222" }]
        });

        const formData = employee.toFormData();

        assert.strictEqual(formData.get("name"), "John Doe", "name is not equal");
        assert.strictEqual(formData.get("address.city"), "New York", "address.city is not equal");
        assert.strictEqual(formData.get("address.zip"), "10001", "address.zip is not equal");
        assert.strictEqual(formData.get("phoneNumbers[0].number"), "111", "phoneNumbers[0].number is not equal");
        assert.strictEqual(formData.get("phoneNumbers[1].number"), "222", "phoneNumbers[1].number is not equal");
        assert.deepEqual(
            [...formData.keys()],
            ["name", "address.city", "address.zip", "phoneNumbers[0].number", "phoneNumbers[1].number"],
            "form fields order is not equal"
        );
    });
});
