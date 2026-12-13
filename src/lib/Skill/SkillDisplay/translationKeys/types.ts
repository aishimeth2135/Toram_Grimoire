export type OptionKeys<Branch extends string, Values> = {
  [Property in keyof Values & string]: {
    [Value in Values[Property] & string]: `skill-query.branch.${Branch}.${Property}.${Value}`
  }
}

export type TitleKeys<Branch extends string, Properties extends string> = {
  [Property in Properties]: `skill-query.branch.${Branch}.${Property}: title`
}
