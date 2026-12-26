import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Schema } from "../../scripts/schema-model.ts";
import { childrenOf, resolvePath, rootTypeName } from "./resolver.ts";

const schema: Schema = JSON.parse(
  readFileSync(
    new URL("../data/schema/pacs.008.001.14.json", import.meta.url),
    "utf8",
  ),
);

test("root type is the message type", () =>
  assert.equal(rootTypeName(schema), "FIToFICustomerCreditTransferV14"));

test("pacs.002 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/pacs.002.001.16.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "FIToFIPaymentStatusReportV16");
  assert.equal(resolvePath(s, "GrpHdr/MsgId")?.typeName, "Max35Text");
});

test("pacs.004 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/pacs.004.001.15.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "PaymentReturnV15");
  assert.equal(
    resolvePath(s, "TxInf/RtrdIntrBkSttlmAmt")?.typeName,
    "ActiveCurrencyAndAmount",
  );
});

test("pacs.009 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/pacs.009.001.13.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "FinancialInstitutionCreditTransferV13");
  assert.ok(resolvePath(s, "CdtTrfTxInf/UndrlygCstmrCdtTrf/PmtId/UETR"));
});

test("camt.056 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/camt.056.001.12.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "FIToFIPaymentCancellationRequestV12");
  assert.ok(resolvePath(s, "Undrlyg/TxInf/OrgnlEndToEndId"));
});

test("camt.029 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/camt.029.001.14.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "ResolutionOfInvestigationV14");
  assert.equal(
    resolvePath(s, "CxlDtls/TxInfAndSts/TxCxlSts")?.typeName,
    "CancellationIndividualStatus1Code",
  );
});

test("simple element by path", () => {
  const r = resolvePath(schema, "GrpHdr/MsgId");
  assert.equal(r?.kind, "simple");
  assert.equal(r?.typeName, "Max35Text");
  assert.equal(r?.mandatory, true);
  assert.equal(r?.repeating, false);
  assert.ok(r?.definition);
});

test("Document/<root> prefix is optional", () =>
  assert.equal(
    resolvePath(schema, `Document/${schema.root}/GrpHdr/MsgId`)?.path,
    "GrpHdr/MsgId",
  ));

test("complex element falls back to its type; repeating, optional", () => {
  const r = resolvePath(schema, "SplmtryData");
  assert.equal(r?.kind, "complex");
  assert.equal(r?.typeName, "SupplementaryData1");
  assert.equal(r?.mandatory, false);
  assert.equal(r?.repeating, true);
  assert.deepEqual(
    childrenOf(schema, r!.typeName).map((e) => "tag" in e && e.tag),
    ["PlcAndNm", "Envlp"],
  );
});

test("choice elements are flagged", () => {
  const id = resolvePath(schema, "CdtTrfTxInf/DbtrAcct/Id");
  assert.equal(id?.typeName, "AccountIdentification4Choice");
  assert.equal(id?.choice, true);
  assert.equal(id?.choiceMember, false);
  const iban = resolvePath(schema, "CdtTrfTxInf/DbtrAcct/Id/IBAN");
  assert.equal(iban?.choiceMember, true);
  assert.equal(iban?.min, 1);
  assert.equal(iban?.mandatory, false);
  assert.equal(iban?.choice, false);
});

test("xs:any is not addressable by path but visible in children", () => {
  assert.equal(resolvePath(schema, "SplmtryData/Envlp/Anything"), undefined);
  const kids = childrenOf(schema, "SupplementaryDataEnvelope1");
  assert.ok(kids.some((e) => "any" in e));
  assert.equal(
    resolvePath(schema, "SplmtryData/Envlp")?.typeName,
    "SupplementaryDataEnvelope1",
  );
});

test("unresolved paths return undefined", () => {
  for (const p of ["", "Nope", "GrpHdr/Nope", "GrpHdr/MsgId/Deeper"])
    assert.equal(resolvePath(schema, p), undefined, p);
});

test("codes in both shapes", () => {
  const coded = resolvePath(schema, "CdtTrfTxInf/ChrgBr");
  assert.equal(coded?.kind, "simple");
  assert.equal(typeof coded?.codes?.[0], "object");
  // No type in this message has plain-string codes, so use a synthetic one.
  const plain: Schema = {
    ...schema,
    simpleTypes: {
      ...schema.simpleTypes,
      Max35Text: { base: "xs:string", codes: ["A", "B"] },
    },
  };
  assert.deepEqual(resolvePath(plain, "GrpHdr/MsgId")?.codes, ["A", "B"]);
});

test("multiplicity is local to the parent, not inherited", () => {
  // Dbtr is mandatory, Nm inside it is optional.
  const nm = resolvePath(schema, "CdtTrfTxInf/Dbtr/Nm");
  assert.equal(nm?.kind, "simple");
  assert.equal(nm?.mandatory, false);
  assert.equal(nm?.repeating, false);
  assert.equal(resolvePath(schema, "CdtTrfTxInf/Dbtr")?.mandatory, true);
  const tx = resolvePath(schema, "CdtTrfTxInf");
  assert.equal(tx?.max, "unbounded");
  assert.equal(tx?.mandatory, true);
  assert.equal(tx?.repeating, true);
});

test("choice nested under a non-choice", () => {
  const id = resolvePath(schema, "CdtTrfTxInf/Dbtr/Id");
  assert.equal(id?.choice, true);
  assert.equal(id?.choiceMember, false);
  for (const p of ["OrgId", "PrvtId"]) {
    const r = resolvePath(schema, `CdtTrfTxInf/Dbtr/Id/${p}`);
    assert.equal(r?.choiceMember, true, p);
    assert.equal(r?.mandatory, false, p);
  }
});

test("pain.001 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/pain.001.001.13.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "CustomerCreditTransferInitiationV13");
  assert.ok(resolvePath(s, "PmtInf/CdtTrfTxInf/PmtId/EndToEndId"));
});

test("camt.053 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/camt.053.001.14.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "BankToCustomerStatementV14");
  assert.ok(resolvePath(s, "Stmt/Ntry/NtryDtls/TxDtls/Refs/EndToEndId"));
});

test("camt.054 schema: own root type, paths resolve", () => {
  const s: Schema = JSON.parse(
    readFileSync(
      new URL("../data/schema/camt.054.001.14.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(rootTypeName(s), "BankToCustomerDebitCreditNotificationV14");
  assert.ok(resolvePath(s, "Ntfctn/Ntry/NtryDtls/TxDtls/Refs/UETR"));
});
