/* eslint-disable @typescript-eslint/class-methods-use-this */

/* eslint-disable max-lines */
/* eslint-disable max-classes-per-file */

import "reflect-metadata";
import {
    KebabCaseNamingStrategy,
    PascalCaseNamingStrategy,
    Serializable,
    SnakeCaseNamingStrategy,
    jsonName,
    jsonObject,
    jsonProperty
} from "../../../src/index.js";


@jsonObject({ namingStrategy: new KebabCaseNamingStrategy() })
export class Iq4r extends Serializable {

    @jsonName("kDoG0ZP7")
    @jsonProperty(void 0, [String], Number)
    public y24KRH?: number | [string] = void 0;

    @jsonProperty(void 0, [Number])
    public q6bVgND59: [number] = [73];

    @jsonName("gKvAD7vxNt")
    @jsonProperty(String)
    protected readonly lqPUSzLo: string = "HRS30ORuiP";

    @jsonName("cNf81oexcV")
    @jsonProperty(void 0, [String], void 0)
    protected readonly sCbY?: [string] = void 0;

    public i5xUZOp (): string {
        return "";
    }

    public eoGBt (): number {
        return 0;
    }

    public a0GnI4FA (): string {
        return "";
    }

    protected k3Z6Qp (): number {
        return 0;
    }

    protected kG5stThS (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new PascalCaseNamingStrategy() })
export class MN4 extends Serializable {

    @jsonName("ymb")
    @jsonProperty(void 0, Number)
    public hbOSex1O?: number = void 0;

    @jsonName("jq8ofSHmQ")
    @jsonProperty(Date)
    public tIV3Kw1P: Date = new Date("1986-01-26 13:03:19 UTC");

    public oso2htp5g5 (): string {
        return "";
    }

    protected sAxq49b (): number {
        return 0;
    }

    protected lH5 (): number {
        return 0;
    }

    protected mvwLJ (): string {
        return "";
    }

    protected p3BdlMsUCc7 (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
export class LBiCJ extends Serializable {

    @jsonName("or3nWL")
    @jsonProperty(Iq4r, [MN4], [Iq4r])
    public qiK: Iq4r | [Iq4r] | [MN4] = new Iq4r();

    @jsonName("jpg")
    @jsonProperty(MN4, [MN4], [Iq4r])
    public xn3MKDEPJQb: MN4 | [Iq4r] | [MN4] = [new MN4()];

    @jsonName("k1XDB7DrcdM")
    @jsonProperty(Iq4r)
    protected readonly tuSAzol3tV: Iq4r = new Iq4r();

    @jsonName("wvROCzyJdc")
    @jsonProperty(String, [MN4], [Iq4r])
    protected readonly sWuGDnktP: string | [Iq4r] | [MN4] = [new MN4()];

    @jsonName("e3d7tZtqGcQ")
    @jsonProperty(MN4, Iq4r, [MN4])
    protected readonly pUQ: Iq4r | MN4 | [MN4] = new MN4();

    protected uAJxyDsedn (): number {
        return 0;
    }

    protected xPTp2f (): number {
        return 0;
    }

    protected pue9Xx (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new KebabCaseNamingStrategy() })
export class BX1 extends Serializable {

    @jsonName("uZ65ZVRG7")
    @jsonProperty(Number, void 0, [Iq4r])
    public mQoxd?: number | [Iq4r] = void 0;

    @jsonName("pX4qXmO6ly")
    @jsonProperty(void 0, [Iq4r])
    public mx5OK?: [Iq4r] = void 0;

    @jsonProperty(String, Iq4r)
    protected readonly mPeMnhP: Iq4r | string = "";

    @jsonName("rWc")
    @jsonProperty(Iq4r, String)
    protected readonly w6VmLm8l: Iq4r | string = "kRidh8m1";

    public ewHHWE5 (): string {
        return "";
    }

    public cfztHEL4z (): number {
        return 0;
    }

    protected kI8VcsP (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
export class Mpq3M0BpBEg extends Serializable {

    @jsonName("fyhMG9d")
    @jsonProperty(void 0, [LBiCJ])
    public ua1CCVUwao7: [LBiCJ] = [new LBiCJ()];

    @jsonName("nxmSFQEyz1J")
    @jsonProperty([Date])
    public lkAW1: [Date] = [new Date("1986-04-29 22:35:56 UTC")];

    @jsonName("jT8Q")
    @jsonProperty([LBiCJ])
    public mMeu5qs6: [LBiCJ] = [new LBiCJ()];

    @jsonName("jVst")
    @jsonProperty([MN4], void 0, [LBiCJ])
    protected readonly q2QvdXEQk: [LBiCJ] | [MN4] = [new MN4()];

    @jsonName("b27A5w208b")
    @jsonProperty([BX1], [MN4])
    protected readonly rPyzb1DJd: [BX1] | [MN4] = [new BX1()];

    public na7 (): number {
        return 0;
    }

    public m2w4J (): string {
        return "";
    }

    public lAE (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new PascalCaseNamingStrategy() })
export class KWGV extends Serializable {

    @jsonName("uaGq")
    @jsonProperty([LBiCJ], Iq4r, void 0)
    public kIsk: Iq4r | [LBiCJ] = new Iq4r();

    @jsonName("iGdR")
    @jsonProperty(LBiCJ, [Number])
    public gi8Ikw: LBiCJ | [number] = new LBiCJ();

    @jsonName("eLSzfAU")
    @jsonProperty(LBiCJ, [Mpq3M0BpBEg])
    protected readonly g6Iwi: LBiCJ | [Mpq3M0BpBEg] = [new Mpq3M0BpBEg()];

    @jsonName("jd0pC5l6xgM")
    @jsonProperty(Iq4r)
    protected readonly t2hsHBXDy: Iq4r = new Iq4r();

    public lUqVK (): string {
        return "";
    }

    protected pW42IVp65KP (): string {
        return "";
    }

    protected jPp3 (): number {
        return 0;
    }

    protected lx9lr1GXp (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new PascalCaseNamingStrategy() })
export class PhJVk extends Serializable {

    @jsonName("dCQ0CvoGg")
    @jsonProperty([Mpq3M0BpBEg])
    public qfS: [Mpq3M0BpBEg] = [new Mpq3M0BpBEg()];

    @jsonName("aqLl6Ysp")
    @jsonProperty(Mpq3M0BpBEg)
    public dyY: Mpq3M0BpBEg = new Mpq3M0BpBEg();

    @jsonName("zkd93Au8Pu")
    @jsonProperty([MN4], void 0)
    protected readonly oSrMO2: [MN4] = [new MN4()];

    public gI9xKQCXXo (): string {
        return "";
    }

    public nFsI1HX (): string {
        return "";
    }

    protected wdmC (): string {
        return "";
    }

    protected mMq0GnS (): number {
        return 0;
    }

    protected x8SFeTfiL (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new PascalCaseNamingStrategy() })
export class Xt4r7LK3 extends Serializable {

    @jsonName("oHlgFlL5cd")
    @jsonProperty(void 0, Mpq3M0BpBEg, KWGV)
    public fMFW16?: KWGV | Mpq3M0BpBEg = void 0;

    @jsonName("t07lTuqhQ")
    @jsonProperty([KWGV], [Mpq3M0BpBEg])
    public mhC: [KWGV] | [Mpq3M0BpBEg] = [new Mpq3M0BpBEg()];

    @jsonName("wtlg")
    @jsonProperty(Number)
    protected readonly dgubUU0hmN: number = -40;

    @jsonName("jOMz3FS")
    @jsonProperty([Date], [KWGV])
    protected readonly prPGQXeoIg: [Date] | [KWGV] = [new KWGV()];

    public lUEtRl7TQW (): number {
        return 0;
    }

    public renU (): number {
        return 0;
    }

    public cf9AF (): string {
        return "";
    }

}

@jsonObject({ namingStrategy: new PascalCaseNamingStrategy() })
export class JaGKd5NFkvJ extends Serializable {

    @jsonName("wEMCaNX")
    @jsonProperty([String])
    public kwmRaLQ: [string] = ["2cXmkJc"];

    @jsonName("h93I472R")
    @jsonProperty(String)
    protected readonly fKEi1Pptkk: string = "zInNmTJ";

    @jsonName("weF9tP")
    @jsonProperty(void 0)
    protected readonly g6AaK2S? = void 0;


    @jsonProperty([BX1])
    protected readonly mC0YZ0BQ: [BX1] = [new BX1()];

    @jsonName("iQFzsLV")
    @jsonProperty(BX1, void 0)
    protected readonly aZJDR: BX1 = new BX1();

    public ufsQoR (): number {
        return 0;
    }

    protected r4L2BCmUM (): number {
        return 0;
    }

}

@jsonObject({ namingStrategy: new KebabCaseNamingStrategy() })
export class So1letl extends Serializable {

    @jsonName("ld4")
    @jsonProperty(PhJVk, [MN4])
    public knPdX4M: PhJVk | [MN4] = new PhJVk();

    @jsonName("szoe")
    @jsonProperty(MN4, [LBiCJ], [MN4])
    public gOuHWQGh5: MN4 | [LBiCJ] | [MN4] = [new LBiCJ()];

    @jsonName("iZFk3EI")
    @jsonProperty(KWGV)
    public pY5Hh9EbB: KWGV = new KWGV();

    @jsonName("vEPNn4B")
    @jsonProperty(Iq4r, [MN4], KWGV)
    protected readonly tNpwhn: Iq4r | KWGV | [MN4] = [new MN4()];

    @jsonName("thoZ4knN4")
    @jsonProperty([LBiCJ], Date)
    protected readonly xxiV: Date | [LBiCJ] = new Date("1995-10-20 16:38:59 UTC");

    public tcXb2DPeSk (): number {
        return 0;
    }

    public rl0nWe (): string {
        return "";
    }

    protected qSoENGYT1Oo (): string {
        return "";
    }

    protected wpmis (): number {
        return 0;
    }

}

@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
export class EpDCe7C extends Serializable {

    @jsonName("rAqf1OK")
    @jsonProperty(MN4)
    public az2c1lrXao: MN4 = new MN4();

    @jsonName("xktPfL")
    @jsonProperty(LBiCJ)
    public gufECW: LBiCJ = new LBiCJ();

    @jsonName("fOoGuQp")
    @jsonProperty(Mpq3M0BpBEg)
    public oDYGrt2Iz: Mpq3M0BpBEg = new Mpq3M0BpBEg();

    @jsonName("n2QipxY9Nmq")
    @jsonProperty(PhJVk)
    public iAfX3: PhJVk = new PhJVk();

    @jsonName("gbDERM")
    @jsonProperty(So1letl)
    public sEX3Xb5qf: So1letl = new So1letl();

    @jsonName("ws8b")
    @jsonProperty(Iq4r)
    protected readonly ef02WBDHEz: Iq4r = new Iq4r();

    @jsonName("tqg")
    @jsonProperty(BX1)
    protected readonly ftB2r: BX1 = new BX1();

    @jsonName("fS0v")
    @jsonProperty(KWGV)
    protected readonly sxEUznJz7bR: KWGV = new KWGV();

    @jsonName("kvicFB")
    @jsonProperty(Xt4r7LK3)
    protected readonly eVCdTQzkEgk: Xt4r7LK3 = new Xt4r7LK3();

    @jsonName("f4o6YIbE4C")
    @jsonProperty(JaGKd5NFkvJ)
    protected readonly lHu9: JaGKd5NFkvJ = new JaGKd5NFkvJ();

    public tugEyRc (): number {
        return 0;
    }

    public nHg1Bs (): number {
        return 0;
    }

    public q793a9QvAVU (): string {
        return "";
    }

}

export { EpDCe7C as TestClass };
