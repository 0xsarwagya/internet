import type { Expression, ObjectExpression } from "estree";

function readObject({ properties }: ObjectExpression): Record<string, unknown> {
  return Object.fromEntries(
    properties.map((property) => {
      if (property.type !== "Property" || property.computed) throw new Error("Expected plain object keys");
      const name = property.key.type === "Identifier" ? property.key.name : readLiteral(property.key as Expression);
      return [String(name), readLiteral(property.value as Expression)];
    }),
  );
}

/** Reads an MDX attribute written as plain data, without running it. */
export function readLiteral(expression: Expression): unknown {
  switch (expression.type) {
    case "Literal":
      return expression.value;
    case "UnaryExpression":
      return -Number(readLiteral(expression.argument));
    case "ArrayExpression":
      return expression.elements.map((element) => readLiteral(element as Expression));
    case "ObjectExpression":
      return readObject(expression);
    default:
      throw new Error(`Expected plain data, found ${expression.type}`);
  }
}
