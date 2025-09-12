"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookInput = exports.ListOpenSlotsInput = exports.SearchProvidersInput = void 0;
const zod_1 = __importDefault(require("zod"));
exports.SearchProvidersInput = zod_1.default.object({
    query: zod_1.default.string().optional(),
    specialty: zod_1.default.string().optional(),
    locationId: zod_1.default.string().optional(),
});
exports.ListOpenSlotsInput = zod_1.default.object({
    providerId: zod_1.default.string(),
    start: zod_1.default.string(),
    end: zod_1.default.string(),
    locationId: zod_1.default.string().optional(),
});
exports.BookInput = zod_1.default.object({
    patient: zod_1.default.object({
        id: zod_1.default.string().optional(),
        name: zod_1.default.string(),
        phone: zod_1.default.string().optional(),
        dob: zod_1.default.string().optional(),
    }),
    providerId: zod_1.default.string(),
    slotId: zod_1.default.string(),
    reason: zod_1.default.string().optional(),
});
