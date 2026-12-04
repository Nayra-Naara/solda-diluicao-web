import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  ReferenceLine,
  ResponsiveContainer
} from "recharts";

import "./GraficoComparacao.css";

const METODOS = {
  manual: {
    nome: "Manual",
    cor: "#891D25"
  },
  semiautomatico: {
    nome: "Semiautomático",
    cor: "#FF7950"
  },
  automatico: {
    nome: "Automático",
    cor: "#CEAE73"
  }
};

function formatarTaxa(valor) {
  return `${valor.toFixed(2).replace(".", ",")}%`;
}

function GraficoComparacao({ resultados = [] }) {
  const dados = Object.keys(METODOS)
    .map((metodo) => {
      const resultado = resultados.find(
        (item) => item.metodo === metodo
      );

      if (!resultado) {
        return null;
      }

      return {
        metodo: METODOS[metodo].nome,
        taxa: resultado.taxa,
        cor: METODOS[metodo].cor
      };
    })
    .filter((item) => item !== null);

  if (dados.length < 2) {
    return null;
  }

  const media =
    dados.reduce((soma, item) => soma + item.taxa, 0) /
    dados.length;

  return (
    <section className="grafico-comparacao">

      <h2>Taxas de diluição</h2>

      <div className="grafico-comparacao-area">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={dados}
            margin={{
              top: 22,
              right: 8,
              bottom: 5,
              left: 0
            }}
            barCategoryGap="20%"
          >

            <CartesianGrid
              strokeDasharray="3 4"
              vertical={false}
              stroke="var(--resultados-borda)"
              strokeOpacity={0.7}
            />

            <XAxis
              dataKey="metodo"
              tick={{
                fill: "var(--resultados-secundario)",
                fontSize: 11
              }}
              tickLine={false}
              axisLine={{
                stroke: "var(--resultados-borda)"
              }}
              tickMargin={10}
              interval={0}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(valor) => `${valor}%`}
              tick={{
                fill: "var(--resultados-secundario)",
                fontSize: 11
              }}
              tickLine={false}
              axisLine={false}
              width={42}
            />

            <Tooltip
              formatter={(valor) => [
                formatarTaxa(valor),
                "Taxa de diluição"
              ]}
              cursor={{
                fill: "var(--resultados-superficie)",
                opacity: 0.5
              }}
              contentStyle={{
                backgroundColor: "var(--resultados-painel)",
                border: "1px solid var(--resultados-borda)",
                borderRadius: "8px",
                fontSize: "12px"
              }}
              labelStyle={{
                color: "var(--resultados-texto)",
                fontWeight: 600
              }}
              itemStyle={{
                color: "var(--resultados-destaque)"
              }}
            />

            <Bar
              dataKey="taxa"
              maxBarSize={100}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            >

              {dados.map((item) => (
                <Cell
                  key={item.metodo}
                  fill={item.cor}
                />
              ))}

              <LabelList
                dataKey="taxa"
                position="top"
                offset={10}
                formatter={formatarTaxa}
                fill="var(--resultados-texto)"
                fontSize={12}
                fontWeight={600}
              />

            </Bar>

            <ReferenceLine
              y={media}
              stroke="var(--resultados-texto)"
              strokeDasharray="5 4"
              strokeWidth={1.3}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      <div className="grafico-comparacao-media">

        <span className="grafico-comparacao-media-linha" />

        <span>
          Média: <strong>{formatarTaxa(media)}</strong>
        </span>

      </div>

    </section>
  );
}

export default GraficoComparacao;