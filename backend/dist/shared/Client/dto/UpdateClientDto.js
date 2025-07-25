"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateClientDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const CreateClientDto_1 = require("./CreateClientDto");
class UpdateClientDto extends (0, mapped_types_1.PartialType)(CreateClientDto_1.CreateClientDto) {
}
exports.UpdateClientDto = UpdateClientDto;
