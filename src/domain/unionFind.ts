// 서로 이어진 단자를 한 묶음으로 모으는 자료구조
export class UnionFind {
  private readonly parent = new Map<string, string>();

  find(value: string): string {
    let root = value;
    while (this.parent.has(root) && this.parent.get(root) !== root) {
      root = this.parent.get(root) as string;
    }
    // 경로 압축
    let current = value;
    while (current !== root) {
      const next = this.parent.get(current) as string;
      this.parent.set(current, root);
      current = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA !== rootB) this.parent.set(rootA, rootB);
  }
}
