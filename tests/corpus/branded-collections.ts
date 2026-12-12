// Arrays, tuples, Sets and Maps intersected with members keyed by a
// `declare`d unique symbol ride the collection's own representation: the key
// has no runtime value, so no program can read or write those members. The
// member values may be any type (here nested tables and an element type).
declare const formatName: unique symbol;
declare const formatParams: unique symbol;
declare const containsSlot: unique symbol;

type Brand<Name extends string, Params extends object> = {
  readonly [formatName]?: Name;
  readonly [formatParams]?: Params;
};
type Contains<Item> = { readonly [containsSlot]?: { readonly child: Item; readonly min: 1 } };

interface Item {
  id: number;
  name: string;
}
type Items = Item[] & Brand<"array", { readonly uniqueItems: true }> & Contains<{ id: number }>;
type Totals = readonly number[] & Brand<"array", { readonly minItems: 1 }>;
type Pair = [number, string] & Brand<"tuple", { readonly maxItems: 2 }>;
type Tags = Set<string> & Brand<"set", { readonly minItems: 1 }> & Contains<string>;
type Scores = Map<string, number> & Brand<"map", { readonly maxItems: 3 }>;

function names(items: Items): string {
  return items.map((item) => item.name).join(",");
}

function sum(values: Totals): number {
  let total = 0;
  for (const value of values) total += value;
  return total;
}

function describe(pair: Pair): string {
  return `${pair[1]}=${pair[0]}`;
}

function tags(set: Tags): string {
  return [...set].sort().join("|") + ":" + set.has("a") + ":" + set.size;
}

function best(scores: Scores): number {
  let top = 0;
  scores.forEach((score) => {
    if (score > top) top = score;
  });
  return top;
}

function make(): Items {
  const out: Items = [{ id: 1, name: "x" }];
  out.push({ id: 2, name: "y" });
  return out;
}

const held: { list: Items; tags?: Tags }[] = [{ list: make() }];
const tagSet: Tags = new Set(["b", "a"]);
tagSet.add("c");
const scores: Scores = new Map([
  ["a", 4],
  ["b", 9],
]);
scores.set("c", 7);

console.log(names(make()));
console.log(sum([1, 2, 3]));
console.log(describe([3, "z"]));
console.log(tags(tagSet));
console.log(best(scores));
console.log(held[0].list.length, held[0].tags === undefined);
