
import React from 'react';
import { Text, View, StyleSheet } from '@react-pdf/renderer';
import type { PkAsn } from '@/app/(main)/perjanjian-kinerja/pk-opd-types';

const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
    },

    // --- Gaya Tabel Umum ---
    table: {
        width: '100%',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#000',
    },

    tableRow: {
        flexDirection: 'row',
        alignItems: 'stretch',
    },

    tableColHeader: {
        padding: 5,
        backgroundColor: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        justifyContent: 'center',
        alignItems: 'center',
    },

    tableCol: {
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: 10,
    },

    // --- Border ---
    colBorderRight: {
        borderRightWidth: 1,
        borderRightColor: '#000',
    },

    colBorderBottom: {
        borderBottomWidth: 1,
        borderBottomColor: '#000',
    },

    // --- Teks ---
    tableCell: {
        fontSize: 11,
    },

    tableCellSmall: {
        fontSize: 8,
    },

    tableCellCenter: {
        textAlign: 'center',
    },

    tableCellBold: {
        fontWeight: 'bold',
    },

    // --- Lebar Kolom ---
    col1: { width: '7%' },
    col2: { width: '25%' },
    col3: { width: '30%' },
    col4: { width: '30%' },
    col5: { width: '10%' },
});

interface Table {
    rekin: PkAsn[];
    level: number;
}

const TableRekin: React.FC<Table> = ({ rekin, level }) => (
    <View style={styles.table}>

        {/* HEADER */}
        <View style={styles.tableRow}>
            <View style={[
                styles.tableColHeader,
                styles.col1,
                styles.colBorderRight,
                styles.colBorderBottom
            ]}>
                <Text style={styles.tableCell}>No</Text>
            </View>

            <View style={[
                styles.tableColHeader,
                styles.col2,
                styles.colBorderRight,
                styles.colBorderBottom
            ]}>
                <Text style={styles.tableCell}>
                    {level === 4
                        ? 'Sasaran Kinerja Atasan'
                        : 'Rencana Kinerja Atasan'}
                </Text>
            </View>

            <View style={[
                styles.tableColHeader,
                styles.col3,
                styles.colBorderRight,
                styles.colBorderBottom
            ]}>
                <Text style={styles.tableCell}>Sasaran Kinerja</Text>
            </View>

            <View style={[
                styles.tableColHeader,
                styles.col4,
                styles.colBorderRight,
                styles.colBorderBottom
            ]}>
                <Text style={styles.tableCell}>Indikator Kinerja</Text>
            </View>

            <View style={[
                styles.tableColHeader,
                styles.col5,
                styles.colBorderBottom
            ]}>
                <Text style={styles.tableCell}>Target</Text>
            </View>
        </View>

        {/* NOMOR KOLOM */}
        <View style={styles.tableRow}>
            {[1, 2, 3, 4, 5].map((number, index) => (
                <View
                    key={number}
                    style={[
                        styles.tableColHeader,
                        [
                            styles.col1,
                            styles.col2,
                            styles.col3,
                            styles.col4,
                            styles.col5,
                        ][index],
                        ...(index !== 4 ? [styles.colBorderRight] : []),
                        styles.colBorderBottom,
                    ]}
                >
                    <Text style={styles.tableCell}>({number})</Text>
                </View>
            ))}
        </View>

        {/* BODY */}
        {rekin.map((item, index) => {
            const indikators = item.indikators ?? [];

            return indikators.map((ind, indIdx) => {
                const targets = ind.targets ?? [];

                return targets.map((tar, tarIdx) => (
                    <View
                        key={`${item.id}-${indIdx}-${tarIdx}`}
                        style={styles.tableRow}
                    >
                        {/* NO */}
                        <View style={[
                            styles.tableCol,
                            styles.col1,
                            styles.colBorderRight,
                            styles.colBorderBottom
                        ]}>
                            <Text style={styles.tableCell}>
                                {indIdx === 0 && tarIdx === 0
                                    ? index + 1
                                    : ''}
                            </Text>
                        </View>

                        {/* REKIN ATASAN */}
                        <View style={[
                            styles.tableCol,
                            styles.col2,
                            styles.colBorderRight,
                            styles.colBorderBottom
                        ]}>
                            <Text style={styles.tableCell}>
                                {indIdx === 0 && tarIdx === 0
                                    ? item.rekin_atasan
                                    : ''}
                            </Text>
                        </View>

                        {/* SASARAN */}
                        <View style={[
                            styles.tableCol,
                            styles.col3,
                            styles.colBorderRight,
                            styles.colBorderBottom
                        ]}>
                            <Text style={styles.tableCell}>
                                {indIdx === 0 && tarIdx === 0
                                    ? item.rekin_pemilik_pk
                                    : ''}
                            </Text>
                        </View>

                        {/* INDIKATOR */}
                        <View style={[
                            styles.tableCol,
                            styles.col4,
                            styles.colBorderRight,
                            styles.colBorderBottom
                        ]}>
                            <Text style={styles.tableCell}>
                                {ind.indikator}
                            </Text>
                        </View>

                        {/* TARGET */}
                        <View style={[
                            styles.tableCol,
                            styles.col5,
                            styles.colBorderBottom
                        ]}>
                            <Text style={styles.tableCellSmall}>
                                {tar.target} / {tar.satuan}
                            </Text>
                        </View>
                    </View>
                ));
            });
        })}
    </View>
);

export default TableRekin;
