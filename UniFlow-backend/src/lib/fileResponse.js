export default class FileResponse {
  constructor({ buffer, fileName, contentType }) {
    this.buffer = buffer;
    this.fileName = fileName;
    this.contentType = contentType;
  }

  getMeta() {
    return {
      filename: this.fileName,
      mimetype: this.contentType,
      size: this.buffer.length,
    };
  }

  async getBuffer() {
    return this.buffer;
  }
}
