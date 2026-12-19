const isCompleteHtmlDocument = (content: string) => {
	return /^\s*<!doctype html/i.test(content) || /^\s*<html[\s>]/i.test(content);
};

export default isCompleteHtmlDocument;
