/* eslint-disable max-statements */
/* eslint-disable max-lines-per-function */
void import("reflect-metadata"); // Polyfill
import type { Friend as IFriend, User as IUser } from "./models/User.js";
import type { FriendSimple as IFriendSimple, UserSimple as IUserSimple } from "./models/UserSimple.js";
import { describe, it } from "node:test";
import { jsonIgnore, jsonName, jsonObject, jsonProperty } from "../src/index.js";
import { Serializable } from "../src/classes/Serializable.js";
import { SnakeCaseNamingStrategy } from "../src/naming-strategies/SnakeCaseNamingStrategy.js";
import { assert } from "chai";
import { fromJSON } from "../src/functions/FromJSON.js";
import { toJSON } from "../src/functions/ToJSON.js";

describe("Base functions", () => {
    it("should deserialize JSON to User instance using instance method fromJSON()", async () => {
        const { User } = await import("./models/User.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });

        const [object] = Reflect.get(json, "default");

        const user: IUser = new User().fromJSON(object);

        assert.isTrue(user instanceof User);
        assert.strictEqual(user.id, object.id, "id is not equal");
        assert.strictEqual(user.index, object.index, "index is not equal");
        assert.strictEqual(user.guid, object.guid, "guid is not equal");
        assert.strictEqual(user.isActive, object.isActive, "isActive is not equal");
        assert.strictEqual(user.balance, object.balance, "balance is not equal");
        assert.strictEqual(user.picture, object.picture, "picture is not equal");
        assert.strictEqual(user.age, object.age, "age is not equal");
        assert.strictEqual(user.eyeColor, object.eyeColor, "eyeColor is not equal");
        assert.strictEqual(user.name, object.name, "name is not equal");
        assert.strictEqual(user.company, object.company, "company is not equal");
        assert.strictEqual(user.email, object.email, "email is not equal");
        assert.strictEqual(user.phone, object.phone, "phone is not equal");
        assert.strictEqual(user.address, object.address, "address is not equal");
        assert.strictEqual(user.about, object.about, "about is not equal");
        assert.strictEqual(user.latitude, object.latitude, "latitude is not equal");
        assert.strictEqual(user.longitude, object.longitude, "longitude is not equal");
        assert.deepEqual(user.tags, object.tags, "tags is not equal");
        assert.strictEqual(user.greeting, object.greeting, "greeting is not equal");
        assert.strictEqual(user.favoriteFruit, object.favoriteFruit, "favoriteFruit is not equal");

        user.friends.forEach((friend: IFriend, index: number) => {
            assert.strictEqual(friend.id, object.friends[index].id, `friend ${String(index)} id is not equal`);
            assert.strictEqual(friend.name, object.friends[index].name, `friend ${String(index)} name is not equal`);
        });
    });

    it("should deserialize JSON to User instance using static method fromJSON()", async () => {
        const { User } = await import("./models/User.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });
        const [object] = Reflect.get(json, "default");

        const user: IUser = User.fromJSON(object);

        assert.isTrue(user instanceof User);
        assert.strictEqual(user.id, object.id, "id is not equal");
        assert.strictEqual(user.index, object.index, "index is not equal");
        assert.strictEqual(user.guid, object.guid, "guid is not equal");
        assert.strictEqual(user.isActive, object.isActive, "isActive is not equal");
        assert.strictEqual(user.balance, object.balance, "balance is not equal");
        assert.strictEqual(user.picture, object.picture, "picture is not equal");
        assert.strictEqual(user.age, object.age, "age is not equal");
        assert.strictEqual(user.eyeColor, object.eyeColor, "eyeColor is not equal");
        assert.strictEqual(user.name, object.name, "name is not equal");
        assert.strictEqual(user.company, object.company, "company is not equal");
        assert.strictEqual(user.email, object.email, "email is not equal");
        assert.strictEqual(user.phone, object.phone, "phone is not equal");
        assert.strictEqual(user.address, object.address, "address is not equal");
        assert.strictEqual(user.about, object.about, "about is not equal");
        assert.strictEqual(user.latitude, object.latitude, "latitude is not equal");
        assert.strictEqual(user.longitude, object.longitude, "longitude is not equal");
        assert.deepEqual(user.tags, object.tags, "tags is not equal");
        assert.strictEqual(user.greeting, object.greeting, "greeting is not equal");
        assert.strictEqual(user.favoriteFruit, object.favoriteFruit, "favoriteFruit is not equal");

        user.friends.forEach((friend: IFriend, index: number) => {
            assert.strictEqual(friend.id, object.friends[index].id, `friend ${String(index)} id is not equal`);
            assert.strictEqual(friend.name, object.friends[index].name, `friend ${String(index)} name is not equal`);
        });
    });

    it("should deserialize JSON string to User instance using instance method fromString()", async () => {
        const { User } = await import("./models/User.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });
        const [object] = Reflect.get(json, "default");

        const user: IUser = new User().fromString(JSON.stringify(object));

        assert.isTrue(user instanceof User);
        assert.strictEqual(user.id, object.id, "id is not equal");
        assert.strictEqual(user.index, object.index, "index is not equal");
        assert.strictEqual(user.guid, object.guid, "guid is not equal");
        assert.strictEqual(user.isActive, object.isActive, "isActive is not equal");
        assert.strictEqual(user.balance, object.balance, "balance is not equal");
        assert.strictEqual(user.picture, object.picture, "picture is not equal");
        assert.strictEqual(user.age, object.age, "age is not equal");
        assert.strictEqual(user.eyeColor, object.eyeColor, "eyeColor is not equal");
        assert.strictEqual(user.name, object.name, "name is not equal");
        assert.strictEqual(user.company, object.company, "company is not equal");
        assert.strictEqual(user.email, object.email, "email is not equal");
        assert.strictEqual(user.phone, object.phone, "phone is not equal");
        assert.strictEqual(user.address, object.address, "address is not equal");
        assert.strictEqual(user.about, object.about, "about is not equal");
        assert.strictEqual(user.latitude, object.latitude, "latitude is not equal");
        assert.strictEqual(user.longitude, object.longitude, "longitude is not equal");
        assert.deepEqual(user.tags, object.tags, "tags is not equal");
        assert.strictEqual(user.greeting, object.greeting, "greeting is not equal");
        assert.strictEqual(user.favoriteFruit, object.favoriteFruit, "favoriteFruit is not equal");

        user.friends.forEach((friend: IFriend, index: number) => {
            assert.strictEqual(friend.id, object.friends[index].id, `friend ${String(index)} id is not equal`);
            assert.strictEqual(friend.name, object.friends[index].name, `friend ${String(index)} name is not equal`);
        });
    });

    it("should deserialize JSON string to User instance using static method fromString()", async () => {
        const { User } = await import("./models/User.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });
        const [object] = Reflect.get(json, "default");

        const user: IUser = User.fromString(JSON.stringify(object));

        assert.isTrue(user instanceof User);
        assert.strictEqual(user.id, object.id, "id is not equal");
        assert.strictEqual(user.index, object.index, "index is not equal");
        assert.strictEqual(user.guid, object.guid, "guid is not equal");
        assert.strictEqual(user.isActive, object.isActive, "isActive is not equal");
        assert.strictEqual(user.balance, object.balance, "balance is not equal");
        assert.strictEqual(user.picture, object.picture, "picture is not equal");
        assert.strictEqual(user.age, object.age, "age is not equal");
        assert.strictEqual(user.eyeColor, object.eyeColor, "eyeColor is not equal");
        assert.strictEqual(user.name, object.name, "name is not equal");
        assert.strictEqual(user.company, object.company, "company is not equal");
        assert.strictEqual(user.email, object.email, "email is not equal");
        assert.strictEqual(user.phone, object.phone, "phone is not equal");
        assert.strictEqual(user.address, object.address, "address is not equal");
        assert.strictEqual(user.about, object.about, "about is not equal");
        assert.strictEqual(user.latitude, object.latitude, "latitude is not equal");
        assert.strictEqual(user.longitude, object.longitude, "longitude is not equal");
        assert.deepEqual(user.tags, object.tags, "tags is not equal");
        assert.strictEqual(user.greeting, object.greeting, "greeting is not equal");
        assert.strictEqual(user.favoriteFruit, object.favoriteFruit, "favoriteFruit is not equal");

        user.friends.forEach((friend: IFriend, index: number) => {
            assert.strictEqual(friend.id, object.friends[index].id, `friend ${String(index)} id is not equal`);
            assert.strictEqual(friend.name, object.friends[index].name, `friend ${String(index)} name is not equal`);
        });
    });

    it("should deserialize JSON to plain class instance using standalone fromJSON() function", async () => {
        const { UserSimple } = await import("./models/UserSimple.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });

        const [object] = Reflect.get(json, "default");

        const user: IUserSimple = fromJSON(new UserSimple(), object);

        assert.isTrue(user instanceof UserSimple);
        assert.strictEqual(user.id, object.id, "id is not equal");
        assert.strictEqual(user.index, object.index, "index is not equal");
        assert.strictEqual(user.guid, object.guid, "guid is not equal");
        assert.strictEqual(user.isActive, object.isActive, "isActive is not equal");
        assert.strictEqual(user.balance, object.balance, "balance is not equal");
        assert.strictEqual(user.picture, object.picture, "picture is not equal");
        assert.strictEqual(user.age, object.age, "age is not equal");
        assert.strictEqual(user.eyeColor, object.eyeColor, "eyeColor is not equal");
        assert.strictEqual(user.name, object.name, "name is not equal");
        assert.strictEqual(user.company, object.company, "company is not equal");
        assert.strictEqual(user.email, object.email, "email is not equal");
        assert.strictEqual(user.phone, object.phone, "phone is not equal");
        assert.strictEqual(user.address, object.address, "address is not equal");
        assert.strictEqual(user.about, object.about, "about is not equal");
        assert.strictEqual(user.latitude, object.latitude, "latitude is not equal");
        assert.strictEqual(user.longitude, object.longitude, "longitude is not equal");
        assert.deepEqual(user.tags, object.tags, "tags is not equal");
        assert.strictEqual(user.greeting, object.greeting, "greeting is not equal");
        assert.strictEqual(user.favoriteFruit, object.favoriteFruit, "favoriteFruit is not equal");

        user.friends.forEach((friend: IFriendSimple, index: number) => {
            assert.strictEqual(friend.id, object.friends[index].id, `friend ${String(index)} id is not equal`);
            assert.strictEqual(friend.name, object.friends[index].name, `friend ${String(index)} name is not equal`);
        });
    });

    it("should deserialize JSON by passing class constructor to standalone fromJSON() function", async () => {
        const { UserSimple } = await import("./models/UserSimple.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });

        const [object] = Reflect.get(json, "default");

        const user: IUserSimple = fromJSON(UserSimple, object);

        assert.isTrue(user instanceof UserSimple);
        assert.strictEqual(user.id, object.id, "id is not equal");
        assert.strictEqual(user.index, object.index, "index is not equal");
        assert.strictEqual(user.guid, object.guid, "guid is not equal");
        assert.strictEqual(user.isActive, object.isActive, "isActive is not equal");
        assert.strictEqual(user.balance, object.balance, "balance is not equal");
        assert.strictEqual(user.picture, object.picture, "picture is not equal");
        assert.strictEqual(user.age, object.age, "age is not equal");
        assert.strictEqual(user.eyeColor, object.eyeColor, "eyeColor is not equal");
        assert.strictEqual(user.name, object.name, "name is not equal");
        assert.strictEqual(user.company, object.company, "company is not equal");
        assert.strictEqual(user.email, object.email, "email is not equal");
        assert.strictEqual(user.phone, object.phone, "phone is not equal");
        assert.strictEqual(user.address, object.address, "address is not equal");
        assert.strictEqual(user.about, object.about, "about is not equal");
        assert.strictEqual(user.latitude, object.latitude, "latitude is not equal");
        assert.strictEqual(user.longitude, object.longitude, "longitude is not equal");
        assert.deepEqual(user.tags, object.tags, "tags is not equal");
        assert.strictEqual(user.greeting, object.greeting, "greeting is not equal");
        assert.strictEqual(user.favoriteFruit, object.favoriteFruit, "favoriteFruit is not equal");

        user.friends.forEach((friend: IFriendSimple, index: number) => {
            assert.strictEqual(friend.id, object.friends[index].id, `friend ${String(index)} id is not equal`);
            assert.strictEqual(friend.name, object.friends[index].name, `friend ${String(index)} name is not equal`);
        });
    });

    it("should serialize plain class instance using standalone toJSON() function", async () => {
        const { UserSimple } = await import("./models/UserSimple.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });

        const [object] = Reflect.get(json, "default");

        const user: IUserSimple = fromJSON(UserSimple, object);
        user.isExpanded = true;
        const serialized = toJSON(user);

        assert.deepEqual(
            Object.keys(serialized),
            Object.keys(new UserSimple()).filter((key) => key !== "isExpanded"),
            "serialized keys are not equal"
        );
        assert.isUndefined(Reflect.get(serialized, "isExpanded"), "isExpanded must be dropped");
        assert.strictEqual(serialized.name, object.name, "name is not equal");
        assert.instanceOf(serialized.registered, Date, "registered is not a Date");
        assert.strictEqual(Reflect.get(serialized, "friends"), user.friends, "friends must be the same");
    });

    it("standalone toJSON() must respect jsonName, jsonIgnore and naming strategy for plain classes", () => {
        @jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
        class ApiRequest {

            @jsonProperty(String)
            public requestId: string = "REQ-12345";

            @jsonProperty(String)
            @jsonName("login")
            public userName: string = "john_doe";

            @jsonIgnore()
            public password: string = "secret";

        }

        const request = new ApiRequest();

        const serialized = toJSON(request);

        assert.deepEqual(Object.keys(serialized), ["request_id", "login"], "serialized keys are not equal");
        assert.strictEqual(serialized.request_id, "REQ-12345", "request_id is not equal");
        assert.strictEqual(serialized.login, "john_doe", "login is not equal");
        assert.isFalse(request instanceof Serializable, "plain class must not become a Serializable");
    });
});
